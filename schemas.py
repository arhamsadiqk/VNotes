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