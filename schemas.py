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