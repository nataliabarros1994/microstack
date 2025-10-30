from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Union, Literal
from datetime import datetime
from enum import Enum
from uuid import UUID

"""
Modelo payment - Gerado automaticamente de schemas Zod
⚠️  NÃO EDITE MANUALMENTE - Execute npm run generate:pydantic para regenerar
"""

class PaymentStatus(str, Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    failed = "failed"
    refunded = "refunded"
    cancelled = "cancelled"

class SubscriptionPlan(str, Enum):
    free = "free"
    basic = "basic"
    pro = "pro"
    enterprise = "enterprise"
