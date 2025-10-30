#!/usr/bin/env python3
"""
Demo Data Seeder for MicroStack Admin Dashboard
Generates realistic email and payment logs for testing
"""

import sys
import os
from pathlib import Path
from datetime import datetime, timedelta
import random

# Add paths
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root / "services" / "email-service"))

from database import SessionLocal, EmailLog, PaymentLog, init_db

# Sample data
NAMES = ["John Doe", "Jane Smith", "Bob Johnson", "Alice Williams", "Charlie Brown",
         "Diana Prince", "Eve Adams", "Frank Miller", "Grace Lee", "Henry Davis"]
DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "company.com", "startup.io"]
PLANS = ["bootstrap", "startup", "corporate"]
PLAN_PRICES = {"bootstrap": "29.99", "startup": "79.99", "corporate": "199.99"}
METHODS = ["credit", "debit", "paypal", "payoneer"]
EMAIL_TYPES = ["registration", "payment"]

def generate_email_logs(db, count=100, days_back=30):
    """Generate random email logs"""
    print(f"Generating {count} email logs...")

    for i in range(count):
        name = random.choice(NAMES)
        email = f"{name.lower().replace(' ', '.')}@{random.choice(DOMAINS)}"

        # Random date within range
        days_ago = random.randint(0, days_back)
        hours_ago = random.randint(0, 23)
        timestamp = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago)

        email_type = random.choice(EMAIL_TYPES)
        status = "sent" if random.random() > 0.05 else "failed"  # 95% success rate

        log = EmailLog(
            user_id=f"user_{random.randint(1000, 9999)}",
            recipient_email=email,
            subject=f"{'Registration Successful' if email_type == 'registration' else 'Payment Confirmed'} - Welcome to MicroStack",
            email_type=email_type,
            status=status,
            error_message="SMTP connection timeout" if status == "failed" and random.random() > 0.5 else None,
            plan_name=random.choice(PLANS) if email_type == "payment" else None,
            amount=PLAN_PRICES[random.choice(PLANS)] if email_type == "payment" else None,
            payment_method=random.choice(METHODS) if email_type == "payment" else None,
            timestamp=timestamp
        )

        db.add(log)

        if (i + 1) % 20 == 0:
            print(f"  Created {i + 1} email logs...")

    db.commit()
    print(f"✓ Created {count} email logs successfully!")

def generate_payment_logs(db, count=50, days_back=30):
    """Generate random payment logs"""
    print(f"\nGenerating {count} payment logs...")

    for i in range(count):
        name = random.choice(NAMES)
        email = f"{name.lower().replace(' ', '.')}@{random.choice(DOMAINS)}"

        # Random date within range
        days_ago = random.randint(0, days_back)
        hours_ago = random.randint(0, 23)
        created_at = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago)

        plan = random.choice(PLANS)
        method = random.choice(METHODS)

        payment = PaymentLog(
            user_id=f"user_{random.randint(1000, 9999)}",
            user_name=name,
            user_email=email,
            plan=plan,
            amount=PLAN_PRICES[plan],
            currency="USD",
            method=method,
            status="completed",
            transaction_id=f"TXN-{random.randint(100000000000, 999999999999)}",
            created_at=created_at
        )

        db.add(payment)

        if (i + 1) % 10 == 0:
            print(f"  Created {i + 1} payment logs...")

    db.commit()
    print(f"✓ Created {count} payment logs successfully!")

def main():
    """Main seeder function"""
    print("=" * 60)
    print("MicroStack Demo Data Seeder")
    print("=" * 60)

    # Initialize database
    print("\nInitializing database...")
    init_db()
    print("✓ Database initialized!")

    # Create session
    db = SessionLocal()

    try:
        # Generate data
        generate_email_logs(db, count=150, days_back=30)
        generate_payment_logs(db, count=75, days_back=30)

        # Print summary
        print("\n" + "=" * 60)
        print("SUMMARY")
        print("=" * 60)

        total_emails = db.query(EmailLog).count()
        total_payments = db.query(PaymentLog).count()

        print(f"Total email logs: {total_emails}")
        print(f"Total payment logs: {total_payments}")

        print("\n✓ Demo data seeding completed successfully!")
        print("\nYou can now view the admin dashboard at:")
        print("  http://localhost:8000/admin/stats")
        print("=" * 60)

    except Exception as e:
        print(f"\n✗ Error: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
