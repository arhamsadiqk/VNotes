from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# This creates the SQLite file "notes.db" in your project folder
engine = create_engine("sqlite:///./notes.db", connect_args={"check_same_thread": False})

# session = a "work shift" with the database. Every request gets its own.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base = the mold every table model is cast from
Base = declarative_base()