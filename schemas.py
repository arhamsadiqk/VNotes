from pydantic import BaseModel

# What the client sends when signing up
class UserCreate(BaseModel):
    name: str
    email: str
    password: str

# What we send back (NEVER include the password hash)
class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True

class CommentCreate(BaseModel):
    text: str

class CommentResponse(BaseModel):
    id: int
    note_id: int
    user_id: int
    text: str

    class Config:
        from_attributes = True

class VoteRequest(BaseModel):
    value: int  # +1 or -1
class NoteCreate(BaseModel):
    title: str
    subject: str
    content: str

class NoteResponse(BaseModel):
    id: int
    user_id: int
    title: str
    subject: str
    content: str
    upvotes: int
    downvotes: int

    class Config:
        from_attributes = True