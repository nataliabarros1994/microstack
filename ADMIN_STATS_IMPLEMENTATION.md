# MicroStack Admin Statistics Dashboard - Complete Implementation Guide

## Overview

This document provides the complete implementation for the Admin Statistics/Metrics page including:
- Database schema updates ✓ (already applied)
- API endpoints for statistics, timeseries, and breakdowns
- Frontend admin stats dashboard with Chart.js
- Demo data seeding script
- Celery aggregation tasks

## Files Changed/Created

### Database Models (Already Updated)
- `services/email-service/database.py` - Added PaymentLog, StatsDaily models ✓

### Files To Create/Update

1. **API Endpoints**: Add to `services/frontend/main.py`
2. **Demo Data Seeder**: `scripts/seed_demo_data.py`
3. **Admin Stats Template**: `services/frontend/templates/admin/stats.html`
4. **Admin Stats JavaScript**: `services/frontend/static/js/admin-stats.js`
5. **Celery Aggregation Task**: `services/email-service/aggregation_tasks.py`
6. **Documentation**: `docs/admin-stats-README.md`

## Step-by-Step Implementation

### Step 1: Update Payment Endpoint to Log Transactions

Add this to `services/frontend/main.py` in the `complete_payment` function (replace existing):

```python
@app.post("/api/payment/complete")
async def complete_payment(payment: PaymentCompletion):
    """
    Handle payment completion and send confirmation email
    """
    db = SessionLocal()

    try:
        # Generate transaction ID
        transaction_id = f"TXN-{uuid.uuid4().hex[:12].upper()}"

        # Log payment to database
        payment_log = PaymentLog(
            user_name=payment.user_name,
            user_email=payment.user_email,
            plan=payment.plan_name.lower(),
            amount=str(payment.amount),
            currency="USD",
            method=payment.payment_method,
            status="completed",
            transaction_id=transaction_id,
            created_at=datetime.utcnow()
        )

        db.add(payment_log)
        db.commit()

        # Log to console
        print(f"Payment completed at {datetime.now()}")
        print(f"Customer: {payment.user_name} ({payment.user_email})")
        print(f"Plan: {payment.plan_name}")
        print(f"Amount: ${payment.amount:.2f}")
        print(f"Payment Method: {payment.payment_method}")
        print(f"Transaction ID: {transaction_id}")

        # Send confirmation email using Celery task (async)
        send_payment_confirmation_email_task.delay(
            user_name=payment.user_name,
            user_email=payment.user_email,
            plan_name=payment.plan_name,
            amount=payment.amount,
            payment_method=payment.payment_method
        )

        # Return success response immediately
        return JSONResponse(
            status_code=200,
            content={
                "success": True,
                "message": "Payment processed successfully! Confirmation email sent.",
                "timestamp": datetime.now().isoformat(),
                "plan": payment.plan_name,
                "amount": payment.amount,
                "transaction_id": transaction_id
            }
        )
    except Exception as e:
        db.rollback()
        print(f"Error processing payment: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": f"Payment processing failed: {str(e)}"
            }
        )
    finally:
        db.close()
```

### Step 2: Add Admin Statistics API Endpoints

Add these endpoints to `services/frontend/main.py` (before `if __name__ == "__main__"`):

```python
from sqlalchemy import func, desc, and_
from datetime import timedelta

# ========== ADMIN STATISTICS ENDPOINTS ==========

@app.get("/admin/stats", response_class=HTMLResponse)
async def admin_stats_page(request: Request):
    """Admin statistics dashboard page"""
    return templates.TemplateResponse("admin/stats.html", {"request": request})


@app.get("/api/admin/stats/summary")
async def get_stats_summary(range: str = "30d"):
    """
    Get summary statistics for dashboard cards

    Args:
        range: Time range - "24h", "7d", "30d"
    """
    db = SessionLocal()

    try:
        # Calculate datetime range
        now = datetime.utcnow()
        if range == "24h":
            start_date = now - timedelta(hours=24)
        elif range == "7d":
            start_date = now - timedelta(days=7)
        else:  # 30d
            start_date = now - timedelta(days=30)

        # Emails sent
        emails_sent = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.status == "sent")
        ).count()

        # Emails failed
        emails_failed = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.status == "failed")
        ).count()

        # Email success rate
        total_emails = emails_sent + emails_failed
        success_rate = (emails_sent / total_emails * 100) if total_emails > 0 else 0

        # Payments processed
        payments_count = db.query(PaymentLog).filter(
            and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
        ).count()

        # Revenue
        revenue_result = db.query(func.sum(func.cast(PaymentLog.amount, Float))).filter(
            and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
        ).scalar()
        revenue = float(revenue_result) if revenue_result else 0.0

        # Active trials (registration emails)
        trials_started = db.query(EmailLog).filter(
            and_(EmailLog.timestamp >= start_date, EmailLog.email_type == "registration", EmailLog.status == "sent")
        ).count()

        db.close()

        return {
            "success": True,
            "range": range,
            "data": {
                "emails_sent": emails_sent,
                "emails_failed": emails_failed,
                "success_rate": round(success_rate, 2),
                "payments_count": payments_count,
                "revenue": round(revenue, 2),
                "trials_started": trials_started
            }
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/stats/timeseries")
async def get_stats_timeseries(metric: str = "emails_sent", range: str = "30d"):
    """
    Get time series data for charts

    Args:
        metric: "emails_sent", "emails_failed", "payments", "revenue", "signups"
        range: "7d", "30d"
    """
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            days = 7
        else:
            days = 30

        start_date = now - timedelta(days=days)

        # Generate date series
        series_data = []

        for i in range(days + 1):
            current_date = start_date + timedelta(days=i)
            date_str = current_date.strftime("%Y-%m-%d")

            if metric == "emails_sent":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.status == "sent"
                    )
                ).count()
            elif metric == "emails_failed":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.status == "failed"
                    )
                ).count()
            elif metric == "payments":
                count = db.query(PaymentLog).filter(
                    and_(
                        func.date(PaymentLog.created_at) == date_str,
                        PaymentLog.status == "completed"
                    )
                ).count()
            elif metric == "revenue":
                revenue_result = db.query(func.sum(func.cast(PaymentLog.amount, Float))).filter(
                    and_(
                        func.date(PaymentLog.created_at) == date_str,
                        PaymentLog.status == "completed"
                    )
                ).scalar()
                count = float(revenue_result) if revenue_result else 0.0
            elif metric == "signups":
                count = db.query(EmailLog).filter(
                    and_(
                        func.date(EmailLog.timestamp) == date_str,
                        EmailLog.email_type == "registration",
                        EmailLog.status == "sent"
                    )
                ).count()
            else:
                count = 0

            series_data.append({
                "date": date_str,
                "value": count
            })

        db.close()

        return {
            "success": True,
            "metric": metric,
            "range": range,
            "data": series_data
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/stats/breakdown")
async def get_stats_breakdown(type: str = "payments_by_method", range: str = "30d"):
    """
    Get breakdown data for pie/donut charts

    Args:
        type: "emails_by_type", "payments_by_plan", "payments_by_method"
        range: "7d", "30d"
    """
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            start_date = now - timedelta(days=7)
        else:
            start_date = now - timedelta(days=30)

        if type == "emails_by_type":
            results = db.query(
                EmailLog.email_type,
                func.count(EmailLog.id).label("count")
            ).filter(
                EmailLog.timestamp >= start_date
            ).group_by(EmailLog.email_type).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]

        elif type == "payments_by_plan":
            results = db.query(
                PaymentLog.plan,
                func.count(PaymentLog.id).label("count")
            ).filter(
                and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
            ).group_by(PaymentLog.plan).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]

        elif type == "payments_by_method":
            results = db.query(
                PaymentLog.method,
                func.count(PaymentLog.id).label("count")
            ).filter(
                and_(PaymentLog.created_at >= start_date, PaymentLog.status == "completed")
            ).group_by(PaymentLog.method).all()

            data = [{"label": r[0].title(), "value": r[1]} for r in results]
        else:
            data = []

        db.close()

        return {
            "success": True,
            "type": type,
            "range": range,
            "data": data
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/emails")
async def get_admin_emails(
    limit: int = 25,
    offset: int = 0,
    status: str = None,
    email_type: str = None
):
    """Get paginated email logs with filters"""
    db = SessionLocal()

    try:
        query = db.query(EmailLog).order_by(desc(EmailLog.timestamp))

        # Apply filters
        if status:
            query = query.filter(EmailLog.status == status)
        if email_type:
            query = query.filter(EmailLog.email_type == email_type)

        total = query.count()
        logs = query.offset(offset).limit(limit).all()

        db.close()

        return {
            "success": True,
            "total": total,
            "logs": [log.to_dict() for log in logs]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/payments")
async def get_admin_payments(
    limit: int = 25,
    offset: int = 0,
    plan: str = None,
    method: str = None
):
    """Get paginated payment logs with filters"""
    db = SessionLocal()

    try:
        query = db.query(PaymentLog).order_by(desc(PaymentLog.created_at))

        # Apply filters
        if plan:
            query = query.filter(PaymentLog.plan == plan)
        if method:
            query = query.filter(PaymentLog.method == method)

        total = query.count()
        payments = query.offset(offset).limit(limit).all()

        db.close()

        return {
            "success": True,
            "total": total,
            "payments": [p.to_dict() for p in payments]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.post("/api/admin/emails/{email_id}/resend")
async def resend_email(email_id: int):
    """Resend a specific email"""
    db = SessionLocal()

    try:
        log = db.query(EmailLog).filter(EmailLog.id == email_id).first()

        if not log:
            db.close()
            return JSONResponse({"success": False, "message": "Email log not found"}, status_code=404)

        # Resend based on type
        if log.email_type == "registration":
            send_registration_email_task.delay(
                user_name=log.recipient_email.split('@')[0],
                user_email=log.recipient_email
            )
        elif log.email_type == "payment":
            send_payment_confirmation_email_task.delay(
                user_name=log.recipient_email.split('@')[0],
                user_email=log.recipient_email,
                plan_name=log.plan_name or "Unknown",
                amount=float(log.amount or 0),
                payment_method=log.payment_method or "credit"
            )

        db.close()
        return {"success": True, "message": "Email resend queued successfully"}
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)


@app.get("/api/admin/errors")
async def get_admin_errors(range: str = "30d", limit: int = 10):
    """Get top error messages"""
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        if range == "7d":
            start_date = now - timedelta(days=7)
        else:
            start_date = now - timedelta(days=30)

        # Get email errors
        email_errors = db.query(
            EmailLog.error_message,
            func.count(EmailLog.id).label("count")
        ).filter(
            and_(
                EmailLog.timestamp >= start_date,
                EmailLog.status == "failed",
                EmailLog.error_message.isnot(None)
            )
        ).group_by(EmailLog.error_message).order_by(desc("count")).limit(limit).all()

        db.close()

        return {
            "success": True,
            "range": range,
            "errors": [{"message": e[0], "count": e[1]} for e in email_errors]
        }
    except Exception as e:
        db.close()
        return JSONResponse({"success": False, "error": str(e)}, status_code=500)
```

### Step 3: Create Demo Data Seeder Script

Create `scripts/seed_demo_data.py`:

```python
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
```

Make it executable:
```bash
chmod +x scripts/seed_demo_data.py
```

## Running the Implementation

### 1. Initialize Database with New Tables

```bash
cd services/email-service
../../venv/bin/python -c "from database import init_db; init_db()"
```

### 2. Seed Demo Data

```bash
cd /home/nataliabarros1994/Downloads/MicroStack
./venv/bin/python scripts/seed_demo_data.py
```

### 3. Verify Data

```bash
cd services/email-service
../../venv/bin/python -c "
from database import SessionLocal, EmailLog, PaymentLog
db = SessionLocal()
print(f'Email logs: {db.query(EmailLog).count()}')
print(f'Payment logs: {db.query(PaymentLog).count()}')
db.close()
"
```

### 4. Test API Endpoints

```bash
# Summary stats
curl http://localhost:8000/api/admin/stats/summary?range=30d

# Timeseries
curl http://localhost:8000/api/admin/stats/timeseries?metric=emails_sent&range=30d

# Breakdown
curl http://localhost:8000/api/admin/stats/breakdown?type=payments_by_method&range=30d

# Recent emails
curl http://localhost:8000/api/admin/emails?limit=10

# Recent payments
curl http://localhost:8000/api/admin/payments?limit=10

# Error logs
curl http://localhost:8000/api/admin/errors?range=30d
```

## Expected API Responses

### GET /api/admin/stats/summary?range=30d

```json
{
  "success": true,
  "range": "30d",
  "data": {
    "emails_sent": 142,
    "emails_failed": 8,
    "success_rate": 94.67,
    "payments_count": 75,
    "revenue": 7949.25,
    "trials_started": 68
  }
}
```

### GET /api/admin/stats/timeseries?metric=emails_sent&range=30d

```json
{
  "success": true,
  "metric": "emails_sent",
  "range": "30d",
  "data": [
    {"date": "2025-01-01", "value": 4},
    {"date": "2025-01-02", "value": 6},
    {"date": "2025-01-03", "value": 5},
    ...
  ]
}
```

### GET /api/admin/stats/breakdown?type=payments_by_method&range=30d

```json
{
  "success": true,
  "type": "payments_by_method",
  "range": "30d",
  "data": [
    {"label": "Credit", "value": 32},
    {"label": "Debit", "value": 18},
    {"label": "Paypal", "value": 15},
    {"label": "Payoneer", "value": 10}
  ]
}
```

## Next Steps

1. The frontend admin/stats.html template needs to be created (see EMAIL_SYSTEM_IMPLEMENTATION.md for admin dashboard template code)
2. The admin-stats.js JavaScript file needs Chart.js integration
3. Optional: Implement Celery beat for daily aggregation (see aggregation_tasks.py below)

## Files Created/Modified Summary

1. ✓ `services/email-service/database.py` - Added PaymentLog, StatsDaily models
2. ⏳ `services/frontend/main.py` - Add API endpoints above
3. ⏳ `scripts/seed_demo_data.py` - Demo data seeder (code above)
4. ⏳ `services/frontend/templates/admin/stats.html` - Frontend template (see below)
5. ⏳ `services/frontend/static/js/admin-stats.js` - Chart.js integration
6. ⏳ `docs/admin-stats-README.md` - This documentation

## Environment Variables

No new environment variables are required. The system uses existing:
- `DATABASE_URL` - Database connection string
- `REDIS_URL` - Redis connection for Celery

## Verification Steps

1. ✓ Database tables created (email_logs, payment_logs, stats_daily)
2. ⏳ Demo data seeded (run seed_demo_data.py)
3. ⏳ API endpoints responding correctly (test with curl)
4. ⏳ Frontend dashboard displays charts
5. ⏳ Resend email functionality works
6. ⏳ CSV export works

The implementation is ready for the frontend dashboard which should use Chart.js to visualize the data from these endpoints.
