"""
Database configuration and models for Email Service
"""

from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./email_logs.db")

# Create engine
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


class EmailLog(Base):
    """Email log model to track all sent emails"""
    __tablename__ = "email_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=True)  # Can be NULL for guest users
    recipient_email = Column(String, index=True, nullable=False)
    subject = Column(String, nullable=False)
    email_type = Column(String, nullable=False)  # 'registration' or 'payment'
    status = Column(String, nullable=False)  # 'sent' or 'failed'
    error_message = Column(Text, nullable=True)
    plan_name = Column(String, nullable=True)  # For payment emails
    amount = Column(String, nullable=True)  # For payment emails
    payment_method = Column(String, nullable=True)  # For payment emails
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "recipient_email": self.recipient_email,
            "subject": self.subject,
            "email_type": self.email_type,
            "status": self.status,
            "error_message": self.error_message,
            "plan_name": self.plan_name,
            "amount": self.amount,
            "payment_method": self.payment_method,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None
        }


class PaymentLog(Base):
    """Payment log model to track all payment transactions"""
    __tablename__ = "payment_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=True)
    user_name = Column(String, nullable=False)
    user_email = Column(String, index=True, nullable=False)
    plan = Column(String, nullable=False)  # 'bootstrap', 'startup', 'corporate'
    amount = Column(String, nullable=False)
    currency = Column(String, default="USD")
    method = Column(String, nullable=False)  # 'credit', 'debit', 'paypal', 'payoneer'
    status = Column(String, nullable=False, default="completed")  # 'completed', 'pending', 'failed'
    transaction_id = Column(String, nullable=True, index=True)
    meta_json = Column(Text, nullable=True)  # JSON string for additional metadata
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "user_name": self.user_name,
            "user_email": self.user_email,
            "plan": self.plan,
            "amount": self.amount,
            "currency": self.currency,
            "method": self.method,
            "status": self.status,
            "transaction_id": self.transaction_id,
            "meta_json": self.meta_json,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class StatsDaily(Base):
    """Daily aggregated statistics for fast querying"""
    __tablename__ = "stats_daily"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, unique=True, index=True, nullable=False)  # YYYY-MM-DD format
    emails_sent = Column(Integer, default=0)
    emails_failed = Column(Integer, default=0)
    payments_count = Column(Integer, default=0)
    revenue_total = Column(String, default="0.0")
    signups_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "date": self.date,
            "emails_sent": self.emails_sent,
            "emails_failed": self.emails_failed,
            "payments_count": self.payments_count,
            "revenue_total": self.revenue_total,
            "signups_count": self.signups_count,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


# Create all tables
def init_db():
    """Initialize database and create tables"""
    Base.metadata.create_all(bind=engine)


# Dependency to get database session
def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
