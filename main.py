from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from database import engine, SessionLocal, Base
import models

# THE important line: creates all 4 tables in notes.db on startup
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Dependency: gives each request its own DB session, closes it after
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def home():
    return {"message": "VNotes API is running"}

@app.get("/test-db")
def test_db(db: Session = Depends(get_db)):
    count = db.query(models.User).count()
    return {"message": "Database connected!", "users_in_db": count}