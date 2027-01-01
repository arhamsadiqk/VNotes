from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from database import engine, Base
import models, schemas
from auth import hash_password, verify_password, create_access_token, get_db, get_current_user

Base.metadata.create_all(bind=engine)

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "VNotes API is running"}

@app.get("/test-db")
def test_db(db: Session = Depends(get_db)):
    count = db.query(models.User).count()
    return {"message": "Database connected!", "users_in_db": count}

# ---------- AUTH ----------
@app.post("/signup", response_model=schemas.UserResponse, status_code=201)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # check if email already exists
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hash_password(user.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)  # gets the auto-generated id from the DB
    return new_user

@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # form_data.username — yes, it's called username, but we put the EMAIL in it
    db_user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not db_user or not verify_password(form_data.password, db_user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(db_user.id)
    return {"access_token": token, "token_type": "bearer"}

# ---------- PROOF IT WORKS ----------
@app.get("/me", response_model=schemas.UserResponse)
def read_me(current_user: models.User = Depends(get_current_user)):
    return current_user
@app.post("/notes/{note_id}/vote")
def vote_on_note(note_id: int, vote: schemas.VoteRequest,
                 db: Session = Depends(get_db),
                 current_user: models.User = Depends(get_current_user)):

    if vote.value not in (1, -1):
        raise HTTPException(status_code=400, detail="Vote value must be +1 or -1")

    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    # 1. Check for existing vote by this user on this note
    existing = db.query(models.Vote).filter(
        models.Vote.user_id == current_user.id,
        models.Vote.note_id == note_id
    ).first()

    if existing:
        if existing.value == vote.value:
            raise HTTPException(status_code=400, detail="You already voted this way")
        # 2. Changed their mind: update the row, fix both counters
        if existing.value == 1:
            note.upvotes -= 1
            note.downvotes += 1
        else:
            note.downvotes -= 1
            note.upvotes += 1
        existing.value = vote.value
    else:
        # 3. First vote from this user
        new_vote = models.Vote(user_id=current_user.id, note_id=note_id, value=vote.value)
        db.add(new_vote)
        if vote.value == 1:
            note.upvotes += 1
        else:
            note.downvotes += 1

    db.commit()
    return {"note_id": note_id, "upvotes": note.upvotes, "downvotes": note.downvotes}
@app.post("/notes/{note_id}/comments", response_model=schemas.CommentResponse, status_code=201)
def add_comment(note_id: int, comment: schemas.CommentCreate,
                db: Session = Depends(get_db),
                current_user: models.User = Depends(get_current_user)):

    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    new_comment = models.Comment(note_id=note_id, user_id=current_user.id, text=comment.text)
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment
@app.get("/notes/{note_id}/comments", response_model=list[schemas.CommentResponse])
def get_comments(note_id: int, db: Session = Depends(get_db)):
    return db.query(models.Comment).filter(models.Comment.note_id == note_id).all()

# ---------- NOTES ----------
@app.post("/notes", response_model=schemas.NoteResponse, status_code=201)
def create_note(note: schemas.NoteCreate,
                db: Session = Depends(get_db),
                current_user: models.User = Depends(get_current_user)):
    new_note = models.Note(
        title=note.title,
        subject=note.subject,
        content=note.content,
        user_id=current_user.id,
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@app.get("/notes/search", response_model=list[schemas.NoteResponse])
def search_notes(q: str, db: Session = Depends(get_db)):
    return db.query(models.Note).filter(
        models.Note.title.contains(q) |
        models.Note.subject.contains(q) |
        models.Note.content.contains(q)
    ).all()

@app.get("/notes", response_model=list[schemas.NoteResponse])
def get_notes(subject: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.Note)
    if subject:
        query = query.filter(models.Note.subject == subject)
    return query.all()

@app.get("/notes/{note_id}", response_model=schemas.NoteResponse)
def get_note(note_id: int, db: Session = Depends(get_db)):
    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note