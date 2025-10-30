from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Union, Literal
from datetime import datetime
from enum import Enum
from uuid import UUID

"""
Modelo auth - Gerado automaticamente de schemas Zod
⚠️  NÃO EDITE MANUALMENTE - Execute npm run generate:pydantic para regenerar
"""

class JWTPayload(BaseModel):
    sub: str
    email: EmailStr
    role: str
    iss: Literal["microstack-auth"]
    aud: List[Literal["web", "mobile"]]
    exp: int
    iat: int

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: Literal["Bearer"]
    expires_in: int

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }
