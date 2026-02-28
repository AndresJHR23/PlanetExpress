"""Esquemas Pydantic para usuarios y autenticación."""
import re
from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, field_validator
from app.models.user import UserRole

EMAIL_REGEX = re.compile(r"^[^@]+@[^@]+\.[^@]+$")


class UserCreate(BaseModel):
    email: str
    full_name: str
    password: str

    @field_validator("email")
    @classmethod
    def email_format(cls, v: str) -> str:
        if not EMAIL_REGEX.match(v):
            raise ValueError("Formato de email inválido")
        return v.lower()


class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def email_format(cls, v: str) -> str:
        return v.lower() if v else v


class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdateRole(BaseModel):
    role: UserRole


class UserUpdateStatus(BaseModel):
    is_active: bool


class TokenPayload(BaseModel):
    sub: str  # user id
    email: str
    role: str
    exp: datetime
    type: str  # "access" | "refresh"


class RefreshRequest(BaseModel):
    refresh_token: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse
