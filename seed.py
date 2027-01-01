from database import SessionLocal, engine, Base
import models

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(models.User).count() == 0:
    from auth import hash_password
    u1 = models.User(name="Priya", email="priya@test.com", password_hash=hash_password("pass123"))
    u2 = models.User(name="Rahul", email="rahul@test.com", password_hash=hash_password("pass123"))
    db.add_all([u1, u2])
    db.commit()

    notes = [
        models.Note(user_id=u1.id, title="Calculus Unit 3", subject="Maths", content="Limits and continuity summary...", upvotes=4, downvotes=0),
        models.Note(user_id=u1.id, title="DBMS Normal Forms", subject="CS", content="1NF 2NF 3NF explained with examples...", upvotes=7, downvotes=1),
        models.Note(user_id=u2.id, title="Kinematics shortcuts", subject="Physics", content="Motion graphs cheat sheet...", upvotes=2, downvotes=0),
        models.Note(user_id=u2.id, title="OS Scheduling", subject="CS", content="RR vs SJF vs FCFS comparison...", upvotes=5, downvotes=0),
    ]
    db.add_all(notes)
    db.commit()
    print("Seeded 2 users + 4 notes")
else:
    print("Database already has data, skipping seed")

db.close()