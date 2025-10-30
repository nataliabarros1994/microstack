from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Union, Literal
from datetime import datetime
from enum import Enum
from uuid import UUID

"""
Modelo user - Gerado automaticamente de schemas Zod
⚠️  NÃO EDITE MANUALMENTE - Execute npm run generate:pydantic para regenerar
"""

class UserRole(str, Enum):
    admin = "admin"
    user = "user"
    guest = "guest"

class UserBase(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    role: UserRole
    is_active: bool = True
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: UserRole
    is_active: bool = True

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }

class UserUpdate(BaseModel):
    email: EmailStr = None
    name: str = None
    role: UserRole = None
    is_active: bool = None

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }

class UserLogin(BaseModel):
    email: EmailStr
    password: str

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }
