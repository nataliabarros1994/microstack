# MicroStack Email Notification System - Implementation Guide

## What Has Been Implemented

### 1. Core Components ✓

- **Database Models** (`services/email-service/database.py`)
  - EmailLog model with fields: user_id, recipient_email, subject, email_type, status, error_message, plan_name, amount, payment_method, timestamp
  - SQLAlchemy ORM with SQLite (easily switchable to PostgreSQL)

- **Celery Configuration** (`services/email-service/celery_config.py`)
  - Redis integration for task queue
  - JSON serialization
  - Task time limits and tracking

- **Celery Tasks** (`services/email-service/email_tasks.py`)
  - `send_registration_email_task` - Async registration email with database logging
  - `send_payment_confirmation_email_task` - Async payment email with database logging

- **Frontend Integration** (`services/frontend/main.py`)
  - Updated endpoints to use Celery tasks instead of BackgroundTasks
  - `/api/payment/complete` - Triggers payment confirmation email
  - `/api/registration/complete` - Triggers registration welcome email

- **Email Templates** (`services/email-service/email_sender.py`)
  - Registration confirmation email with branded HTML template
  - Payment confirmation email with purchase details
  - SMTP configuration with environment variables

### 2. Payment Validation ✓

All implemented in `services/frontend/static/js/payment.js`:

- **Card Number Validation**
  - Luhn algorithm verification
  - Length validation (13-19 digits)
  - Detailed error messages

- **Expiry Date Validation**
  - MM/YY format validation
  - Past date detection
  - Month range validation (01-12)

- **CVV Validation**
  - Card brand-specific length (3 for most, 4 for Amex)
  - Digit-only validation
  - Detailed error messages

- **Payment Methods**
  - Credit card with installments
  - Debit card
  - PayPal integration
  - Payoneer integration

## Setup Instructions

### Step 1: Install Redis

```bash
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
sudo systemctl enable redis

# macOS
brew install redis
brew services start redis

# Verify Redis is running
redis-cli ping
# Should return: PONG
```

### Step 2: Initialize Database

```bash
cd /home/nataliabarros1994/Downloads/MicroStack/services/email-service
../../venv/bin/python -c "from database import init_db; init_db()"
```

### Step 3: Start Celery Worker

Open a new terminal and run:

```bash
cd /home/nataliabarros1994/Downloads/MicroStack/services/email-service
../../venv/bin/celery -A celery_config worker --loglevel=info
```

Keep this terminal open - Celery worker must be running to process email tasks.

### Step 4: Configure Email Settings

Create a `.env` file or set environment variables:

```bash
export SMTP_SERVER="smtp.gmail.com"
export SMTP_PORT="587"
export SMTP_USERNAME="your_email@gmail.com"
export SMTP_PASSWORD="your_app_password"  # Gmail App Password, not regular password
export FROM_EMAIL="noreply@microstack.com"
export FROM_NAME="MicroStack Team"
export REDIS_URL="redis://localhost:6379/0"
export DATABASE_URL="sqlite:///./email_logs.db"  # or PostgreSQL connection string
```

**Gmail App Password Setup:**
1. Go to Google Account settings
2. Security → 2-Step Verification
3. App Passwords → Generate new app password
4. Use the generated 16-character password as SMTP_PASSWORD

### Step 5: Start Frontend Service

```bash
cd /home/nataliabarros1994/Downloads/MicroStack
lsof -ti:8000 | xargs kill -9 2>/dev/null
cd services/frontend && ../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```

## Testing the System

### Test Registration Email

1. Go to http://localhost:8000/free-trial
2. Fill in the registration form
3. Submit the form
4. Check Celery worker terminal - you should see task execution
5. Check your email for registration confirmation

### Test Payment Email

1. Go to http://localhost:8000/pricing
2. Click "Get Started" on any plan
3. Fill in payment form with test data:
   - **Card Number:** 4111111111111111 (Visa test card)
   - **Expiry:** 12/25
   - **CVV:** 123
   - **Name:** Test User
4. Submit payment
5. Check Celery worker terminal - you should see task execution
6. Check your email for payment confirmation

### Check Email Logs

```bash
cd /home/nataliabarros1994/Downloads/MicroStack/services/email-service
../../venv/bin/python -c "
from database import SessionLocal, EmailLog
db = SessionLocal()
logs = db.query(EmailLog).order_by(EmailLog.timestamp.desc()).limit(10).all()
for log in logs:
    print(f'{log.timestamp} | {log.email_type} | {log.status} | {log.recipient_email}')
db.close()
"
```

## Admin Dashboard (To Be Completed)

The admin dashboard at `/admin/emails` still needs to be implemented. Here's what it needs:

### Required API Endpoints (add to `services/frontend/main.py`):

```python
from sqlalchemy import desc

@app.get("/admin/emails")
async def admin_emails_page(request: Request):
    """Admin email logs page"""
    return templates.TemplateResponse("admin/emails.html", {"request": request})

@app.get("/api/admin/emails")
async def get_email_logs(
    page: int = 1,
    per_page: int = 20,
    status: str = None,
    email_type: str = None,
    sort_by: str = "timestamp",
    sort_order: str = "desc"
):
    """Get paginated email logs with filters"""
    db = SessionLocal()

    # Build query
    query = db.query(EmailLog)

    # Apply filters
    if status:
        query = query.filter(EmailLog.status == status)
    if email_type:
        query = query.filter(EmailLog.email_type == email_type)

    # Apply sorting
    if sort_order == "desc":
        query = query.order_by(desc(getattr(EmailLog, sort_by)))
    else:
        query = query.order_by(getattr(EmailLog, sort_by))

    # Get total count
    total = query.count()

    # Apply pagination
    offset = (page - 1) * per_page
    logs = query.offset(offset).limit(per_page).all()

    db.close()

    return {
        "logs": [log.to_dict() for log in logs],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page
    }

@app.post("/api/admin/emails/resend/{email_id}")
async def resend_email(email_id: int):
    """Resend a specific email"""
    db = SessionLocal()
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
```

### Admin Template (create `services/frontend/templates/admin/emails.html`):

See the detailed template in the separate admin template file that needs to be created.

## Architecture Overview

```
┌─────────────────┐
│   User Action   │
│ (Registration/  │
│    Payment)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  FastAPI        │
│  Endpoint       │
│  /api/*         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Celery Task    │
│  .delay()       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Redis Queue    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Celery Worker  │
│  (Background)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│  Send Email     │────▶│  Log to         │
│  via SMTP       │     │  Database       │
└─────────────────┘     └─────────────────┘
```

## Environment Variables Reference

```bash
# SMTP Configuration
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_16_char_app_password
FROM_EMAIL=noreply@microstack.com
FROM_NAME=MicroStack Team

# Redis Configuration
REDIS_URL=redis://localhost:6379/0

# Database Configuration
DATABASE_URL=sqlite:///./email_logs.db
# For PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost:5432/microstack
```

## Troubleshooting

### Emails Not Sending

1. **Check Celery Worker is Running:**
   ```bash
   ps aux | grep celery
   ```

2. **Check Redis is Running:**
   ```bash
   redis-cli ping
   ```

3. **Check SMTP Credentials:**
   - Verify Gmail App Password (not regular password)
   - Enable "Less secure app access" if using regular Gmail

4. **Check Celery Logs:**
   - Look at the terminal where Celery worker is running
   - Check for error messages

### Database Issues

1. **Recreate Database:**
   ```bash
   rm services/email-service/email_logs.db
   cd services/email-service
   ../../venv/bin/python -c "from database import init_db; init_db()"
   ```

### Port Already in Use

```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Kill all Celery workers
pkill -f celery
```

## Production Deployment Checklist

- [ ] Use PostgreSQL instead of SQLite
- [ ] Use dedicated Redis instance (AWS ElastiCache, Redis Cloud, etc.)
- [ ] Use dedicated email service (SendGrid, Mailgun, AWS SES)
- [ ] Set up Celery monitoring (Flower)
- [ ] Implement rate limiting for email sending
- [ ] Add email retry logic with exponential backoff
- [ ] Set up log rotation for Celery worker logs
- [ ] Configure Celery autoscaling
- [ ] Implement admin authentication for `/admin/*` routes
- [ ] Set up SSL/TLS for all connections
- [ ] Add email template versioning
- [ ] Implement email unsubscribe functionality

## Next Steps

1. Complete admin dashboard implementation (see "Admin Dashboard" section above)
2. Test with real SMTP credentials
3. Implement authentication for admin routes
4. Add email template customization
5. Set up monitoring and alerting
6. Deploy to production with proper environment variables

## Support

For issues or questions:
- Check Celery worker logs
- Check Redis connectivity
- Verify SMTP credentials
- Review database logs
- Check frontend logs at `logs/frontend.log`
