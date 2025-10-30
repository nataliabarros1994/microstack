# MicroStack SaaS Platform - Complete Documentation

**Version:** 2.0.0
**Last Updated:** October 2025
**Maintained by:** Golden Glow IT Solutions

---

## Table of Contents

1. [Overview](#1-overview)
2. [System Architecture](#2-system-architecture)
3. [Services and Ports](#3-services-and-ports)
4. [Functional Features](#4-functional-features)
5. [Payments and Subscription Flow](#5-payments-and-subscription-flow)
6. [Email System](#6-email-system)
7. [Admin Statistics Dashboard](#7-admin-statistics-dashboard)
8. [Database Schema](#8-database-schema)
9. [Folder Structure](#9-folder-structure)
10. [Security](#10-security)
11. [Maintenance & Monitoring](#11-maintenance--monitoring)
12. [Future Improvements](#12-future-improvements)

---

## 1. Overview

### Purpose

**MicroStack** is a multi-service SaaS feedback platform designed to help businesses collect, analyze, and act on customer feedback efficiently. Similar to platforms like SaberFeedback.com, MicroStack provides:

- **Website Feedback Collection**: Embeddable forms (NPS, Star Ratings, Custom Text)
- **Response Analytics**: Real-time dashboards and trend analysis
- **Automated Email Notifications**: Registration confirmations, payment receipts, error alerts
- **Trial Management**: Free trial signup with automated conversion tracking
- **Payment Processing**: Multiple payment methods (Credit/Debit cards, PayPal, Payoneer)
- **Admin Dashboard**: Comprehensive metrics, email logs, payment tracking

### Core Value Proposition

1. **Easy Integration**: Simple JavaScript embed codes for any website
2. **Real-Time Analytics**: Instant feedback visualization with Chart.js
3. **Automated Workflows**: Email notifications, payment processing, trial-to-paid conversion
4. **Scalable Architecture**: Microservices design for independent scaling
5. **Developer-Friendly**: RESTful APIs, comprehensive documentation, easy deployment

### Technology Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Backend Framework** | FastAPI | 0.104+ | High-performance async Python web framework |
| **Frontend Templates** | Jinja2 | 3.1+ | Server-side HTML rendering |
| **UI Framework** | Bootstrap 5 | 5.3+ | Responsive CSS framework |
| **JavaScript** | Vanilla JS | ES6+ | Client-side interactivity, validation |
| **Database** | SQLite / PostgreSQL | - | Data persistence |
| **Web Server** | Uvicorn | 0.24+ | ASGI server for FastAPI |
| **Task Queue** | Celery | 5.3+ | Async email processing |
| **Message Broker** | Redis | 7.0+ | Celery backend, caching |
| **Payment Processing** | Stripe API | - | Credit/debit card processing |
| **Email Service** | SMTP / SendGrid | - | Transactional emails |
| **Charts & Visualization** | Chart.js | 4.4+ | Admin dashboard analytics |
| **ORM** | SQLAlchemy | 2.0+ | Database abstraction layer |

### Key Features

- Multi-tenant architecture ready
- JWT-based authentication
- RESTful API design
- Async task processing (Celery)
- Payment validation with Luhn algorithm
- Email logging and retry mechanism
- Admin statistics with time-series data
- Responsive mobile-first design
- CORS-enabled for cross-origin requests

---

## 2. System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Internet / Users                         │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
                    ┌───────────────────────┐
                    │   NGINX (Optional)    │
                    │   Reverse Proxy       │
                    │   Port 80/443         │
                    └───────────┬───────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
    ┌──────────────────┐ ┌─────────────┐ ┌──────────────┐
    │  Frontend        │ │  Auth       │ │  Survey      │
    │  Service         │ │  Service    │ │  Service     │
    │  Port 8000       │ │  Port 8001  │ │  Port 8002   │
    │                  │ │             │ │              │
    │  - Web UI        │ │  - JWT      │ │  - Surveys   │
    │  - Templates     │ │  - Login    │ │  - Responses │
    │  - Static Files  │ │  - Register │ │  - Forms     │
    └────────┬─────────┘ └──────┬──────┘ └──────┬───────┘
             │                  │               │
             │                  │               │
             └──────────────────┼───────────────┘
                                │
                                ▼
                    ┌───────────────────────┐
                    │  Response Service     │
                    │  Port 8003            │
                    │                       │
                    │  - Analytics          │
                    │  - Aggregation        │
                    └───────────┬───────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
    ┌──────────────────┐ ┌─────────────┐ ┌──────────────┐
    │  Email Service   │ │  Database   │ │  Redis       │
    │  + Celery        │ │  SQLite/    │ │  Message     │
    │                  │ │  PostgreSQL │ │  Queue       │
    │  - SMTP          │ │             │ │              │
    │  - Templates     │ │  - Users    │ │  - Celery    │
    │  - Logging       │ │  - Surveys  │ │  - Cache     │
    └──────────────────┘ └─────────────┘ └──────────────┘
```

### Communication Flow

#### User Registration Flow
```
User → Frontend (/free-trial)
  → POST /api/registration/complete
    → Email Service (Celery Task)
      → SMTP Server
    → Database (email_logs)
  → Success Page
```

#### Payment Processing Flow
```
User → Frontend (/pricing)
  → Payment Form Validation (JS)
    → Luhn Algorithm Check
    → Expiry Date Validation
  → POST /api/payment/complete
    → Database (payment_logs)
    → Email Service (Celery Task)
      → Payment Confirmation Email
    → Database (email_logs)
  → Success Response
```

#### Admin Dashboard Flow
```
Admin → Frontend (/admin/stats)
  → GET /api/admin/stats/summary
    → Database Query (email_logs, payment_logs)
    → Aggregation (SQLAlchemy)
  → Chart.js Rendering
  → Interactive Filters
```

### Inter-Service Communication

All services communicate via **HTTP/REST APIs**:

- **Frontend Service** acts as the main gateway
- **Auth Service** provides JWT tokens for authenticated routes
- **Survey/Response Services** handle business logic
- **Email Service** operates asynchronously via Celery

**No direct database sharing** between services (microservices best practice).

---

## 3. Services and Ports

### Service Inventory

| Service | Port | Status | Key Endpoints | Description |
|---------|------|--------|---------------|-------------|
| **Frontend Service** | 8000 | Production | `/`, `/pricing`, `/trial`, `/admin/stats` | Main web interface, serves templates and static files |
| **Auth Service** | 8001 | Production | `/register`, `/login`, `/health` | JWT-based authentication and user management |
| **Survey Service** | 8002 | Production | `/surveys`, `/responses`, `/health` | Survey creation and feedback storage |
| **Response Service** | 8003 | Production | `/analyze`, `/aggregate`, `/health` | Feedback analysis and reporting |
| **Email Service** | N/A | Background | Celery tasks only | Async email processing and logging |
| **Redis** | 6379 | Production | N/A | Message queue for Celery |
| **PostgreSQL/SQLite** | 5432/File | Production | N/A | Primary data store |

### Service Details

#### Frontend Service (Port 8000)
**Technology**: FastAPI + Jinja2 + Bootstrap 5
**Main File**: `services/frontend/main.py`

**Responsibilities**:
- Serve web pages (HTML/CSS/JS)
- Handle payment form submissions
- Integrate with auth/survey/response services
- Provide admin dashboard
- Trigger email notifications

**Key Routes**:
- `GET /` - Homepage
- `GET /pricing` - Pricing plans
- `GET /free-trial` - Registration form
- `POST /api/payment/complete` - Process payments
- `POST /api/registration/complete` - Handle signups
- `GET /admin/stats` - Admin dashboard
- `GET /api/admin/stats/summary` - Statistics API

#### Auth Service (Port 8001)
**Technology**: FastAPI + JWT
**Main File**: `services/auth-service/main.py`

**Responsibilities**:
- User registration and login
- JWT token generation and validation
- Password hashing (bcrypt)
- Session management

**Key Routes**:
- `POST /register` - Create new user
- `POST /login` - Authenticate user
- `POST /logout` - Invalidate token
- `GET /health` - Health check

#### Survey Service (Port 8002)
**Technology**: FastAPI + SQLAlchemy
**Main File**: `services/survey-service/main.py`

**Responsibilities**:
- Create and manage surveys
- Store feedback responses
- CRUD operations on surveys

**Key Routes**:
- `POST /surveys` - Create survey
- `GET /surveys/{id}` - Get survey
- `POST /responses` - Submit feedback
- `GET /health` - Health check

#### Response Service (Port 8003)
**Technology**: FastAPI + SQLAlchemy
**Main File**: `services/response-service/main.py`

**Responsibilities**:
- Aggregate survey responses
- Calculate analytics (NPS scores, averages)
- Generate reports

**Key Routes**:
- `GET /analyze/{survey_id}` - Get analytics
- `GET /aggregate` - Aggregate data
- `GET /health` - Health check

#### Email Service (Background)
**Technology**: Celery + Redis + SMTP
**Main Files**: `services/email-service/email_tasks.py`, `celery_config.py`

**Responsibilities**:
- Send registration confirmation emails
- Send payment confirmation emails
- Log all email attempts
- Retry failed emails

**Celery Tasks**:
- `send_registration_email_task` - Welcome emails
- `send_payment_confirmation_email_task` - Purchase receipts

---

## 4. Functional Features

### 4.1 Homepage & Hero Section

**Route**: `GET /`
**Template**: `services/frontend/templates/index.html`

**Features**:
- Product overview with hero image
- Key benefits (3-column grid)
- Customer testimonials
- CTA buttons (Free Trial, Book Demo)
- Responsive navigation bar

**Technologies**: Bootstrap 5, Jinja2

---

### 4.2 Customer Stories & Case Studies

**Routes**:
- `GET /case-studies/clinical-skills-pro`
- `GET /case-studies/aicpa`

**Features**:
- Real-world use cases
- Metrics and results
- Client testimonials
- Before/after comparisons

**Template**: `services/frontend/templates/case-studies/*.html`

---

### 4.3 Trial Registration

**Route**: `GET /free-trial`, `POST /api/registration/complete`
**Template**: `services/frontend/templates/free_trial.html`

**Features**:
1. **Form Fields**:
   - Full Name (required)
   - Email (validated)
   - Password (min 8 chars, validation)
   - Company Name (optional)
   - Phone Number (optional)

2. **Validation** (client-side):
   - Email format check
   - Password strength meter
   - Real-time error messages

3. **Backend Processing**:
   ```python
   @app.post("/api/registration/complete")
   async def complete_registration(registration: RegistrationComplete):
       # Log registration
       # Send welcome email (Celery async)
       send_registration_email_task.delay(
           user_name=registration.user_name,
           user_email=registration.user_email
       )
       return {"success": True}
   ```

4. **Email Confirmation**:
   - Welcome email sent immediately
   - Trial activation link
   - Getting started guide

---

### 4.4 Pricing Plans

**Route**: `GET /pricing`
**Template**: `services/frontend/templates/pricing.html`

**Plans**:

| Plan | Price | Features |
|------|-------|----------|
| **Bootstrap** | $29.99/mo | 1,000 responses, 3 surveys, Email support |
| **Startup** | $79.99/mo | 10,000 responses, Unlimited surveys, Priority support, API access |
| **Corporate** | $199.99/mo | Unlimited responses, White-label, Dedicated account manager, SLA |

**Features**:
- Interactive plan comparison
- Monthly/Annual toggle
- "Get Started" CTAs
- Feature checkmarks

---

### 4.5 Feedback Forms

**Routes**:
- `GET /product/feedback-forms`
- `GET /product/visual-feedback`
- `GET /product/triggering-feedback`

**Form Types**:
1. **NPS (Net Promoter Score)**:
   - 0-10 scale
   - Follow-up text field
   - Real-time score calculation

2. **Star Rating**:
   - 1-5 stars (interactive)
   - Optional comment
   - Visual feedback on hover

3. **Custom Text**:
   - Multi-line textarea
   - Character counter
   - Optional file upload

**Embed Code**:
```html
<script src="https://microstack.com/widget.js"></script>
<script>
  MicroStack.init({
    surveyId: 'abc123',
    position: 'bottom-right',
    theme: 'light'
  });
</script>
```

---

### 4.6 Dashboard (Admin)

**Route**: `GET /admin/stats`
**Template**: `services/frontend/templates/admin/stats.html` (to be created)

**Features**:
- **Summary Cards**:
  - Emails Sent (24h)
  - Email Success Rate
  - Payments Processed
  - Total Revenue
  - Active Trials

- **Charts** (Chart.js):
  - Time-series: Emails sent/failed over 30 days
  - Line chart: Payment trends
  - Pie chart: Payments by method (Credit/Debit/PayPal/Payoneer)
  - Bar chart: Signups per day

- **Data Tables**:
  - Recent 25 emails (with resend button)
  - Recent 25 payments
  - Top error messages

- **Filters**:
  - Date range selector (24h/7d/30d/custom)
  - Status filters (sent/failed)
  - Export to CSV

---

### 4.7 Email Notifications

**Types**:
1. **Registration Confirmation**:
   - Subject: "Registration Successful - Welcome to MicroStack"
   - Content: Welcome message, trial details, next steps
   - Template: HTML with branded header/footer

2. **Payment Confirmation**:
   - Subject: "Payment Confirmed - Thank You!"
   - Content: Invoice, plan details, transaction ID
   - Template: HTML receipt format

3. **Error Notifications** (to admin):
   - Subject: "MicroStack: Payment Failed"
   - Content: Error details, user info, timestamp

**Example Email Template**:
```html
<html>
<body style="font-family: Arial, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto;">
    <h1 style="color: #2c3e50;">Welcome to MicroStack!</h1>
    <p>Hi {{ user_name }},</p>
    <p>Your trial has been activated successfully.</p>
    <a href="https://microstack.com/dashboard"
       style="background: #3498db; color: white; padding: 10px 20px;">
      Get Started
    </a>
  </div>
</body>
</html>
```

---

### 4.8 Authentication Flow

**JWT-Based Authentication**:

1. **User Registration**:
   ```
   POST /register
   {
     "email": "user@example.com",
     "password": "securepass123",
     "name": "John Doe"
   }
   → 201 Created
   {
     "user_id": "uuid-123",
     "message": "Registration successful"
   }
   ```

2. **User Login**:
   ```
   POST /login
   {
     "email": "user@example.com",
     "password": "securepass123"
   }
   → 200 OK
   {
     "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
     "token_type": "bearer",
     "expires_in": 3600
   }
   ```

3. **Authenticated Requests**:
   ```
   GET /api/surveys
   Headers:
     Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
   ```

**Session Management**:
- Tokens expire after 1 hour
- Refresh tokens valid for 7 days
- Logout invalidates token server-side

---

## 5. Payments and Subscription Flow

### Payment Form UI

**Location**: `GET /pricing` → Click "Get Started" → Payment Modal

**Form Fields**:
1. **Card Number**:
   - Format: 16 digits (VISA/MasterCard)
   - Validation: Luhn algorithm
   - Masking: `**** **** **** 1234`

2. **Expiry Date**:
   - Format: MM/YY
   - Validation: Future date check
   - Range: 01-12 for month

3. **CVV**:
   - Format: 3 digits (4 for Amex)
   - Validation: Numeric only
   - Hidden input (type="password")

4. **Cardholder Name**:
   - Validation: Alphabetic characters

5. **Billing Address** (optional):
   - Street, City, State, ZIP

**Payment Methods**:
- Credit Card (Visa, MasterCard, Amex)
- Debit Card
- PayPal (redirect to PayPal)
- Payoneer (redirect to Payoneer)

### Validation Rules

**Client-Side Validation** (`services/frontend/static/js/payment.js`):

```javascript
// Card Number Validation (Luhn Algorithm)
function validateCardNumber(cardNumber) {
  let sum = 0;
  let isEven = false;

  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber[i]);

    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isEven = !isEven;
  }

  return {
    valid: sum % 10 === 0,
    error: sum % 10 !== 0 ? "Invalid card number" : null
  };
}

// Expiry Date Validation
function validateExpiryDate(expiry) {
  const [month, year] = expiry.split('/');
  const now = new Date();
  const expDate = new Date(2000 + parseInt(year), parseInt(month) - 1);

  if (expDate < now) {
    return { valid: false, error: "Card expired" };
  }

  return { valid: true, error: null };
}

// CVV Validation
function validateCVV(cvv, cardType) {
  const expectedLength = cardType === 'amex' ? 4 : 3;

  if (cvv.length !== expectedLength) {
    return {
      valid: false,
      error: `CVV must be ${expectedLength} digits`
    };
  }

  return { valid: true, error: null };
}
```

**Server-Side Processing**:

```python
@app.post("/api/payment/complete")
async def complete_payment(payment: PaymentCompletion):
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

        # Send confirmation email (async)
        send_payment_confirmation_email_task.delay(
            user_name=payment.user_name,
            user_email=payment.user_email,
            plan_name=payment.plan_name,
            amount=payment.amount,
            payment_method=payment.payment_method
        )

        return {
            "success": True,
            "transaction_id": transaction_id,
            "message": "Payment processed successfully"
        }

    except Exception as e:
        db.rollback()
        return {"success": False, "error": str(e)}
    finally:
        db.close()
```

### Error Handling

**Common Errors**:
- `INVALID_CARD_NUMBER` - Failed Luhn check
- `EXPIRED_CARD` - Expiry date in past
- `INVALID_CVV` - Wrong length or format
- `DECLINED` - Payment gateway rejected
- `INSUFFICIENT_FUNDS` - Bank declined
- `NETWORK_ERROR` - Connection timeout

**User-Friendly Messages**:
```javascript
const errorMessages = {
  INVALID_CARD_NUMBER: "Please check your card number",
  EXPIRED_CARD: "Your card has expired",
  INVALID_CVV: "Please check your security code",
  DECLINED: "Payment was declined. Please try another card",
  NETWORK_ERROR: "Connection error. Please try again"
};
```

### Trial to Paid Conversion

1. **Trial Signup**: User registers for free trial
2. **Trial Period**: 14 days of full access
3. **Expiry Reminder**: Email sent 3 days before expiry
4. **Conversion Prompt**: Upgrade CTA in dashboard
5. **Payment**: User completes payment form
6. **Upgrade**: Account status changed to `paid`
7. **Confirmation**: Email sent with invoice

---

## 6. Email System

### Email Types and Templates

#### 1. Registration Confirmation Email

**Trigger**: `POST /api/registration/complete`
**Celery Task**: `send_registration_email_task.delay()`

**Template Variables**:
- `{{ user_name }}` - User's full name
- `{{ user_email }}` - Email address
- `{{ dashboard_url }}` - Link to dashboard
- `{{ trial_days }}` - Number of trial days

**HTML Template**:
```html
<html>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f4;">
  <div style="max-width: 600px; margin: 20px auto; background: white; padding: 30px;">
    <img src="https://microstack.com/logo.png" alt="MicroStack" style="height: 40px;">

    <h1 style="color: #2c3e50; margin-top: 20px;">
      Welcome to MicroStack, {{ user_name }}!
    </h1>

    <p style="color: #555; font-size: 16px; line-height: 1.6;">
      Your account has been created successfully.
      You now have <strong>{{ trial_days }} days</strong> of free access to all features.
    </p>

    <a href="{{ dashboard_url }}"
       style="display: inline-block; background: #3498db; color: white;
              padding: 12px 30px; text-decoration: none; border-radius: 5px;
              margin: 20px 0;">
      Go to Dashboard
    </a>

    <h3 style="color: #2c3e50; margin-top: 30px;">Getting Started</h3>
    <ul style="color: #555; line-height: 1.8;">
      <li>Create your first survey</li>
      <li>Embed the widget on your website</li>
      <li>Start collecting feedback</li>
    </ul>

    <p style="color: #999; font-size: 12px; margin-top: 30px;">
      Generated with MicroStack &copy; 2025
    </p>
  </div>
</body>
</html>
```

#### 2. Payment Confirmation Email

**Trigger**: `POST /api/payment/complete`
**Celery Task**: `send_payment_confirmation_email_task.delay()`

**Template Variables**:
- `{{ user_name }}` - Customer name
- `{{ plan_name }}` - Subscription plan (Bootstrap/Startup/Corporate)
- `{{ amount }}` - Payment amount
- `{{ payment_method }}` - Payment method used
- `{{ transaction_id }}` - Unique transaction ID
- `{{ invoice_url }}` - Link to download invoice

**HTML Template**:
```html
<html>
<body style="font-family: Arial, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <h1 style="color: #27ae60;">Payment Successful!</h1>

    <p>Hi {{ user_name }},</p>
    <p>Thank you for your payment. Your subscription is now active.</p>

    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
      <tr style="background: #f8f8f8;">
        <td style="padding: 10px; border: 1px solid #ddd;"><strong>Plan</strong></td>
        <td style="padding: 10px; border: 1px solid #ddd;">{{ plan_name }}</td>
      </tr>
      <tr>
        <td style="padding: 10px; border: 1px solid #ddd;"><strong>Amount</strong></td>
        <td style="padding: 10px; border: 1px solid #ddd;">${{ amount }}</td>
      </tr>
      <tr style="background: #f8f8f8;">
        <td style="padding: 10px; border: 1px solid #ddd;"><strong>Payment Method</strong></td>
        <td style="padding: 10px; border: 1px solid #ddd;">{{ payment_method }}</td>
      </tr>
      <tr>
        <td style="padding: 10px; border: 1px solid #ddd;"><strong>Transaction ID</strong></td>
        <td style="padding: 10px; border: 1px solid #ddd;">{{ transaction_id }}</td>
      </tr>
    </table>

    <a href="{{ invoice_url }}" style="color: #3498db;">Download Invoice (PDF)</a>

    <p style="margin-top: 30px; color: #999; font-size: 12px;">
      Co-Authored-By: Claude &lt;noreply@anthropic.com&gt;<br>
      Generated with MicroStack
    </p>
  </div>
</body>
</html>
```

### SMTP Configuration

**Environment Variables**:
```bash
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=noreply@microstack.com
SMTP_PASSWORD=app_password_here
FROM_EMAIL=noreply@microstack.com
FROM_NAME=MicroStack Team
```

**Gmail App Password Setup**:
1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Navigate to App Passwords
4. Generate password for "Mail"
5. Use 16-character code as `SMTP_PASSWORD`

**Alternative Providers**:
- **SendGrid**: Higher deliverability, 100 emails/day free
- **Mailgun**: Developer-friendly, 5,000 emails/mo free
- **AWS SES**: $0.10 per 1,000 emails

### Email Logging

**Database Schema** (`email_logs` table):
```sql
CREATE TABLE email_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id VARCHAR(100),
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    email_type VARCHAR(50) NOT NULL, -- 'registration' or 'payment'
    status VARCHAR(50) NOT NULL, -- 'sent' or 'failed'
    error_message TEXT,
    plan_name VARCHAR(100),
    amount VARCHAR(20),
    payment_method VARCHAR(50),
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_timestamp (timestamp),
    INDEX idx_status (status),
    INDEX idx_email_type (email_type)
);
```

**Logging Implementation**:
```python
# In email_tasks.py (Celery task)
@celery_app.task
def send_registration_email_task(user_name, user_email):
    db = SessionLocal()

    try:
        # Send email via SMTP
        send_email(
            to=user_email,
            subject="Registration Successful - Welcome to MicroStack",
            html=render_template('registration.html', user_name=user_name)
        )

        # Log success
        log = EmailLog(
            recipient_email=user_email,
            subject="Registration Successful",
            email_type="registration",
            status="sent",
            timestamp=datetime.utcnow()
        )
        db.add(log)
        db.commit()

    except Exception as e:
        # Log failure
        log = EmailLog(
            recipient_email=user_email,
            subject="Registration Successful",
            email_type="registration",
            status="failed",
            error_message=str(e),
            timestamp=datetime.utcnow()
        )
        db.add(log)
        db.commit()
    finally:
        db.close()
```

### Retry Mechanism

**Celery Retry Configuration**:
```python
@celery_app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60  # Wait 60 seconds between retries
)
def send_email_with_retry(self, email_data):
    try:
        send_email(**email_data)
    except SMTPException as exc:
        # Retry on SMTP errors
        raise self.retry(exc=exc, countdown=60)
```

### Admin Resend Functionality

**API Endpoint**:
```python
@app.post("/api/admin/emails/{email_id}/resend")
async def resend_email(email_id: int):
    db = SessionLocal()
    log = db.query(EmailLog).filter(EmailLog.id == email_id).first()

    if not log:
        return {"success": False, "message": "Email log not found"}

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
            plan_name=log.plan_name,
            amount=float(log.amount),
            payment_method=log.payment_method
        )

    db.close()
    return {"success": True, "message": "Email queued for resend"}
```

---

## 7. Admin Statistics Dashboard

### Dashboard Overview

**Route**: `GET /admin/stats`
**Backend API**: Multiple endpoints (see API Reference)

**Key Metrics Displayed**:

1. **Summary Cards** (Top Row):
   - Emails Sent (24h/7d/30d)
   - Emails Failed (24h/7d/30d)
   - Success Rate (%)
   - Payments Processed (count)
   - Total Revenue ($)
   - Active Trials (count)

2. **Time-Series Charts** (Middle Section):
   - Line Chart: Emails sent/failed over time
   - Line Chart: Payments and revenue trends
   - Bar Chart: Signups per day

3. **Breakdown Pie Charts** (Bottom Left):
   - Emails by Type (Registration vs Payment)
   - Payments by Plan (Bootstrap/Startup/Corporate)
   - Payments by Method (Credit/Debit/PayPal/Payoneer)

4. **Data Tables** (Bottom Right):
   - Recent 25 Emails (with status, timestamp, type)
   - Recent 25 Payments (with plan, amount, method)
   - Top 10 Error Messages (with count)

### API Endpoints

#### GET /api/admin/stats/summary

**Query Parameters**:
- `range` (optional): `24h`, `7d`, `30d` (default: `30d`)

**Example Request**:
```bash
curl http://localhost:8000/api/admin/stats/summary?range=30d
```

**Example Response**:
```json
{
  "success": true,
  "range": "30d",
  "data": {
    "emails_sent": 130,
    "emails_failed": 10,
    "success_rate": 92.86,
    "payments_count": 72,
    "revenue": 7489.28,
    "trials_started": 69
  }
}
```

#### GET /api/admin/stats/timeseries

**Query Parameters**:
- `metric` (required): `emails_sent`, `emails_failed`, `payments`, `revenue`, `signups`
- `range` (optional): `7d`, `30d` (default: `30d`)

**Example Request**:
```bash
curl http://localhost:8000/api/admin/stats/timeseries?metric=emails_sent&range=30d
```

**Example Response**:
```json
{
  "success": true,
  "metric": "emails_sent",
  "range": "30d",
  "data": [
    {"date": "2025-10-01", "value": 4},
    {"date": "2025-10-02", "value": 6},
    {"date": "2025-10-03", "value": 5},
    ...
  ]
}
```

#### GET /api/admin/stats/breakdown

**Query Parameters**:
- `type` (required): `emails_by_type`, `payments_by_plan`, `payments_by_method`
- `range` (optional): `7d`, `30d` (default: `30d`)

**Example Request**:
```bash
curl http://localhost:8000/api/admin/stats/breakdown?type=payments_by_method&range=30d
```

**Example Response**:
```json
{
  "success": true,
  "type": "payments_by_method",
  "range": "30d",
  "data": [
    {"label": "Credit", "value": 32},
    {"label": "Debit", "value": 18},
    {"label": "Paypal", "value": 15},
    {"label": "Payoneer", "value": 7}
  ]
}
```

### Chart.js Integration

**Example Line Chart** (Email Trends):
```javascript
// In admin-stats.js
async function loadEmailTrendsChart() {
  const response = await fetch('/api/admin/stats/timeseries?metric=emails_sent&range=30d');
  const data = await response.json();

  const ctx = document.getElementById('emailTrendsChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.data.map(d => d.date),
      datasets: [{
        label: 'Emails Sent',
        data: data.data.map(d => d.value),
        borderColor: '#3498db',
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Email Sending Trends (Last 30 Days)'
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}
```

**Example Pie Chart** (Payment Methods):
```javascript
async function loadPaymentMethodsChart() {
  const response = await fetch('/api/admin/stats/breakdown?type=payments_by_method&range=30d');
  const data = await response.json();

  const ctx = document.getElementById('paymentMethodsChart').getContext('2d');
  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: data.data.map(d => d.label),
      datasets: [{
        data: data.data.map(d => d.value),
        backgroundColor: [
          '#3498db', // Credit
          '#2ecc71', // Debit
          '#f39c12', // PayPal
          '#e74c3c'  // Payoneer
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        },
        title: {
          display: true,
          text: 'Payments by Method'
        }
      }
    }
  });
}
```

### CSV Export

**Implementation**:
```javascript
function exportToCSV() {
  fetch('/api/admin/emails?limit=1000')
    .then(res => res.json())
    .then(data => {
      const csv = convertToCSV(data.logs);
      downloadCSV(csv, 'email_logs.csv');
    });
}

function convertToCSV(data) {
  const headers = ['ID', 'Email', 'Type', 'Status', 'Timestamp'];
  const rows = data.map(log => [
    log.id,
    log.recipient_email,
    log.email_type,
    log.status,
    log.timestamp
  ]);

  return [headers, ...rows]
    .map(row => row.join(','))
    .join('\n');
}

function downloadCSV(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}
```

### Celery Daily Aggregation (Optional)

For performance optimization, pre-compute daily statistics:

```python
# In services/email-service/aggregation_tasks.py
from celery import Celery
from celery.schedules import crontab

@celery_app.task
def aggregate_daily_stats():
    """Run daily at midnight to pre-compute stats"""
    db = SessionLocal()

    today = datetime.utcnow().date()

    # Calculate daily metrics
    emails_sent = db.query(EmailLog).filter(
        func.date(EmailLog.timestamp) == today,
        EmailLog.status == "sent"
    ).count()

    emails_failed = db.query(EmailLog).filter(
        func.date(EmailLog.timestamp) == today,
        EmailLog.status == "failed"
    ).count()

    payments_count = db.query(PaymentLog).filter(
        func.date(PaymentLog.created_at) == today
    ).count()

    revenue_total = db.query(func.sum(func.cast(PaymentLog.amount, Float))).filter(
        func.date(PaymentLog.created_at) == today
    ).scalar() or 0.0

    signups_count = db.query(EmailLog).filter(
        func.date(EmailLog.timestamp) == today,
        EmailLog.email_type == "registration"
    ).count()

    # Store in stats_daily table
    stats = StatsDaily(
        date=today.isoformat(),
        emails_sent=emails_sent,
        emails_failed=emails_failed,
        payments_count=payments_count,
        revenue_total=str(revenue_total),
        signups_count=signups_count
    )

    db.add(stats)
    db.commit()
    db.close()

# Configure Celery Beat schedule
celery_app.conf.beat_schedule = {
    'aggregate-daily-stats': {
        'task': 'aggregation_tasks.aggregate_daily_stats',
        'schedule': crontab(hour=0, minute=0),  # Run at midnight
    },
}
```

---

## 8. Database Schema

### Entity-Relationship Diagram

```
┌─────────────────┐         ┌─────────────────┐
│     users       │         │   email_logs    │
├─────────────────┤         ├─────────────────┤
│ id (PK)         │         │ id (PK)         │
│ email (UNIQUE)  │         │ user_id (FK)    │
│ password_hash   │         │ recipient_email │
│ name            │         │ subject         │
│ company         │         │ email_type      │
│ phone           │         │ status          │
│ plan            │         │ error_message   │
│ status          │         │ plan_name       │
│ created_at      │         │ amount          │
│ updated_at      │         │ payment_method  │
└─────────────────┘         │ timestamp       │
                            └─────────────────┘

┌─────────────────┐         ┌─────────────────┐
│  payment_logs   │         │   stats_daily   │
├─────────────────┤         ├─────────────────┤
│ id (PK)         │         │ id (PK)         │
│ user_id (FK)    │         │ date (UNIQUE)   │
│ user_name       │         │ emails_sent     │
│ user_email      │         │ emails_failed   │
│ plan            │         │ payments_count  │
│ amount          │         │ revenue_total   │
│ currency        │         │ signups_count   │
│ method          │         │ created_at      │
│ status          │         └─────────────────┘
│ transaction_id  │
│ meta_json       │
│ created_at      │
└─────────────────┘

┌─────────────────┐         ┌─────────────────┐
│    surveys      │         │   responses     │
├─────────────────┤         ├─────────────────┤
│ id (PK)         │◄────────│ id (PK)         │
│ user_id (FK)    │         │ survey_id (FK)  │
│ title           │         │ respondent_id   │
│ description     │         │ answers_json    │
│ type            │         │ rating          │
│ status          │         │ feedback_text   │
│ created_at      │         │ created_at      │
│ updated_at      │         └─────────────────┘
└─────────────────┘
```

### Table Definitions

#### users
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    phone VARCHAR(50),
    plan VARCHAR(50) DEFAULT 'trial', -- trial, bootstrap, startup, corporate
    status VARCHAR(50) DEFAULT 'active', -- active, suspended, cancelled
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_plan (plan),
    INDEX idx_status (status)
);
```

#### email_logs
```sql
CREATE TABLE email_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id VARCHAR(100),
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    email_type VARCHAR(50) NOT NULL, -- 'registration', 'payment'
    status VARCHAR(50) NOT NULL, -- 'sent', 'failed'
    error_message TEXT,
    plan_name VARCHAR(100),
    amount VARCHAR(20),
    payment_method VARCHAR(50), -- 'credit', 'debit', 'paypal', 'payoneer'
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_timestamp (timestamp),
    INDEX idx_status (status),
    INDEX idx_email_type (email_type),
    INDEX idx_recipient (recipient_email)
);
```

#### payment_logs
```sql
CREATE TABLE payment_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id VARCHAR(100),
    user_name VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    plan VARCHAR(100) NOT NULL, -- 'bootstrap', 'startup', 'corporate'
    amount VARCHAR(20) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    method VARCHAR(50) NOT NULL, -- 'credit', 'debit', 'paypal', 'payoneer'
    status VARCHAR(50) NOT NULL DEFAULT 'completed', -- 'completed', 'pending', 'failed'
    transaction_id VARCHAR(100) UNIQUE,
    meta_json TEXT, -- Additional metadata as JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_status (status),
    INDEX idx_user_email (user_email),
    INDEX idx_transaction_id (transaction_id)
);
```

#### stats_daily
```sql
CREATE TABLE stats_daily (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date VARCHAR(10) UNIQUE NOT NULL, -- YYYY-MM-DD format
    emails_sent INTEGER DEFAULT 0,
    emails_failed INTEGER DEFAULT 0,
    payments_count INTEGER DEFAULT 0,
    revenue_total VARCHAR(20) DEFAULT '0.0',
    signups_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (date)
);
```

#### surveys
```sql
CREATE TABLE surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL, -- 'nps', 'star_rating', 'text', 'multiple_choice'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'paused', 'closed'
    settings_json TEXT, -- Survey configuration as JSON
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);
```

#### responses
```sql
CREATE TABLE responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    survey_id INTEGER NOT NULL,
    respondent_id VARCHAR(255), -- Anonymous or user ID
    answers_json TEXT NOT NULL, -- Response data as JSON
    rating INTEGER, -- For NPS/star ratings
    feedback_text TEXT, -- For text feedback
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (survey_id) REFERENCES surveys(id),
    INDEX idx_survey_id (survey_id),
    INDEX idx_created_at (created_at)
);
```

### Relationships

- **users** ← **email_logs**: One user can have many email logs (1:N)
- **users** ← **payment_logs**: One user can have many payment logs (1:N)
- **users** ← **surveys**: One user can create many surveys (1:N)
- **surveys** ← **responses**: One survey can have many responses (1:N)

### Sample Data Queries

**Get user's payment history**:
```sql
SELECT * FROM payment_logs
WHERE user_email = 'user@example.com'
ORDER BY created_at DESC;
```

**Calculate total revenue**:
```sql
SELECT SUM(CAST(amount AS DECIMAL(10,2))) AS total_revenue
FROM payment_logs
WHERE status = 'completed';
```

**Get email success rate**:
```sql
SELECT
    COUNT(CASE WHEN status = 'sent' THEN 1 END) * 100.0 / COUNT(*) AS success_rate
FROM email_logs
WHERE timestamp >= datetime('now', '-30 days');
```

**Get survey responses with rating > 8**:
```sql
SELECT s.title, r.rating, r.feedback_text, r.created_at
FROM responses r
JOIN surveys s ON r.survey_id = s.id
WHERE r.rating >= 8
ORDER BY r.created_at DESC;
```

---

## 9. Folder Structure

```
MicroStack/
├── docs/                               # Documentation files
│   ├── PROJECT-DOCUMENTATION.md       # This file
│   ├── API-REFERENCE.md               # API endpoints reference
│   ├── DEPLOYMENT-GUIDE.md            # Installation and deployment
│   └── ARCHITECTURE.md                # System architecture diagrams
│
├── services/                           # Microservices
│   ├── frontend/                      # Main web application (Port 8000)
│   │   ├── main.py                    # FastAPI application
│   │   ├── templates/                 # Jinja2 HTML templates
│   │   │   ├── index.html             # Homepage
│   │   │   ├── pricing.html           # Pricing page
│   │   │   ├── free_trial.html        # Registration form
│   │   │   ├── dashboard.html         # User dashboard
│   │   │   ├── admin.html             # Admin panel
│   │   │   ├── success.html           # Success page
│   │   │   ├── product/               # Product feature pages
│   │   │   ├── case-studies/          # Case study templates
│   │   │   └── blog/                  # Blog templates
│   │   └── static/                    # Static assets
│   │       ├── css/                   # Stylesheets
│   │       │   └── payment.css        # Payment form styles
│   │       ├── js/                    # JavaScript files
│   │       │   ├── payment.js         # Payment validation
│   │       │   └── admin-stats.js     # Admin dashboard charts
│   │       └── images/                # Images and logos
│   │
│   ├── auth-service/                  # Authentication service (Port 8001)
│   │   ├── main.py                    # FastAPI app
│   │   ├── models.py                  # User models
│   │   ├── auth.py                    # JWT handling
│   │   └── database.py                # Database connection
│   │
│   ├── survey-service/                # Survey management (Port 8002)
│   │   ├── main.py                    # FastAPI app
│   │   ├── models.py                  # Survey models
│   │   └── database.py                # Database connection
│   │
│   ├── response-service/              # Response analytics (Port 8003)
│   │   ├── main.py                    # FastAPI app
│   │   ├── analytics.py               # Data aggregation
│   │   └── database.py                # Database connection
│   │
│   └── email-service/                 # Email processing (Background)
│       ├── email_tasks.py             # Celery tasks
│       ├── celery_config.py           # Celery configuration
│       ├── email_sender.py            # SMTP functionality
│       ├── database.py                # Email log models
│       └── templates/                 # Email HTML templates
│           ├── registration.html      # Welcome email
│           └── payment.html           # Payment confirmation
│
├── scripts/                            # Utility scripts
│   ├── seed_demo_data.py              # Populate demo data
│   ├── migrate_db.py                  # Database migrations
│   └── backup_db.sh                   # Database backup script
│
├── logs/                               # Application logs
│   ├── frontend.log                   # Frontend service logs
│   ├── auth.log                       # Auth service logs
│   ├── survey.log                     # Survey service logs
│   ├── response.log                   # Response service logs
│   └── celery.log                     # Celery worker logs
│
├── tests/                              # Test suite
│   ├── test_auth.py                   # Auth service tests
│   ├── test_payments.py               # Payment validation tests
│   ├── test_emails.py                 # Email service tests
│   └── test_api.py                    # API integration tests
│
├── venv/                               # Python virtual environment
│
├── .env                                # Environment variables (not in git)
├── .env.example                        # Example environment variables
├── .gitignore                          # Git ignore rules
├── requirements.txt                    # Python dependencies
├── run-all.sh                          # Start all services script
├── Makefile                            # Build and deployment commands
├── docker-compose.yml                  # Docker Compose configuration
├── Dockerfile                          # Docker image definition
├── README.md                           # Project README
└── LICENSE                             # Software license

Database Files (SQLite):
├── email_logs.db                      # Email logs database
├── users.db                           # Users database (in auth-service)
├── surveys.db                         # Surveys database (in survey-service)
└── responses.db                       # Responses database (in response-service)
```

### Key File Purposes

| File/Directory | Purpose |
|----------------|---------|
| `services/frontend/main.py` | Main web application, routes, and API endpoints |
| `services/frontend/templates/` | HTML templates with Jinja2 syntax |
| `services/frontend/static/js/payment.js` | Client-side payment validation (Luhn, CVV, expiry) |
| `services/email-service/email_tasks.py` | Celery async tasks for email sending |
| `services/email-service/database.py` | EmailLog, PaymentLog, StatsDaily models |
| `scripts/seed_demo_data.py` | Generates 150 emails + 75 payments for testing |
| `.env` | Environment variables (SMTP credentials, database URLs) |
| `run-all.sh` | Bash script to start all services simultaneously |
| `requirements.txt` | Python packages (FastAPI, Celery, SQLAlchemy, etc.) |
| `docker-compose.yml` | Multi-container Docker configuration |

---

## 10. Security

### 10.1 Authentication & Authorization

**JWT Token Security**:
```python
# In services/auth-service/auth.py
import jwt
from datetime import datetime, timedelta

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
```

**Password Hashing**:
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

### 10.2 HTTPS & CORS Configuration

**CORS Setup** (in `main.py`):
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://microstack.com", "https://www.microstack.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

**HTTPS Enforcement** (via NGINX):
```nginx
server {
    listen 80;
    server_name microstack.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name microstack.com;

    ssl_certificate /etc/letsencrypt/live/microstack.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/microstack.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 10.3 Input Validation

**Pydantic Models** for request validation:
```python
from pydantic import BaseModel, EmailStr, validator

class PaymentCompletion(BaseModel):
    user_name: str
    user_email: EmailStr
    plan_name: str
    amount: float
    payment_method: str

    @validator('amount')
    def amount_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError('Amount must be positive')
        return v

    @validator('payment_method')
    def validate_payment_method(cls, v):
        allowed = ['credit', 'debit', 'paypal', 'payoneer']
        if v not in allowed:
            raise ValueError(f'Payment method must be one of: {allowed}')
        return v
```

**SQL Injection Prevention**:
- Use SQLAlchemy ORM (parameterized queries)
- Never concatenate user input into SQL strings
- Example:
```python
# GOOD (parameterized)
user = db.query(User).filter(User.email == user_email).first()

# BAD (vulnerable to SQL injection)
user = db.execute(f"SELECT * FROM users WHERE email = '{user_email}'")
```

**XSS Prevention**:
- Jinja2 auto-escapes variables by default
- Use `|safe` filter only for trusted content
- Example:
```html
<!-- GOOD (auto-escaped) -->
<p>Welcome, {{ user_name }}</p>

<!-- BAD (vulnerable to XSS) -->
<p>Welcome, {{ user_name|safe }}</p>
```

### 10.4 Rate Limiting

**Implementation** (using `slowapi`):
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/api/payment/complete")
@limiter.limit("5/minute")  # Max 5 payments per minute per IP
async def complete_payment(request: Request, payment: PaymentCompletion):
    # ... payment processing
```

**CAPTCHA Integration** (optional):
```html
<!-- In payment form -->
<script src="https://www.google.com/recaptcha/api.js" async defer></script>
<div class="g-recaptcha" data-sitekey="your-site-key"></div>
```

```python
# Backend verification
import requests

def verify_recaptcha(response_token: str) -> bool:
    secret_key = os.getenv("RECAPTCHA_SECRET_KEY")
    verify_url = "https://www.google.com/recaptcha/api/siteverify"

    payload = {
        "secret": secret_key,
        "response": response_token
    }

    response = requests.post(verify_url, data=payload)
    result = response.json()

    return result.get("success", False)
```

### 10.5 Sensitive Data Handling

**Environment Variables** (`.env` file):
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/microstack

# JWT
JWT_SECRET_KEY=your-super-secret-key-change-in-production

# SMTP
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=noreply@microstack.com
SMTP_PASSWORD=your-app-password

# Redis
REDIS_URL=redis://localhost:6379/0

# Payment Gateway
STRIPE_API_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Admin Credentials
ADMIN_EMAIL=admin@microstack.com
ADMIN_PASSWORD_HASH=$2b$12$...
```

**Loading Environment Variables**:
```python
from dotenv import load_dotenv
import os

load_dotenv()  # Load .env file

SMTP_USERNAME = os.getenv("SMTP_USERNAME")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./email_logs.db")
```

**Security Checklist**:
- [ ] Change default `SECRET_KEY` in production
- [ ] Use HTTPS for all production traffic
- [ ] Enable CORS only for trusted domains
- [ ] Implement rate limiting on all API endpoints
- [ ] Hash passwords with bcrypt (min cost factor 12)
- [ ] Store API keys in environment variables
- [ ] Rotate JWT tokens regularly
- [ ] Use prepared statements (ORMs) to prevent SQL injection
- [ ] Validate and sanitize all user inputs
- [ ] Enable CSRF protection for forms
- [ ] Implement 2FA for admin accounts
- [ ] Log all security events (failed logins, etc.)

---

## 11. Maintenance & Monitoring

### 11.1 Logs Location

**Log Files**:
```
logs/
├── frontend.log          # Frontend service logs
├── auth.log             # Auth service logs
├── survey.log           # Survey service logs
├── response.log         # Response service logs
└── celery.log           # Celery worker logs
```

**Log Rotation** (using `logrotate`):
```bash
# /etc/logrotate.d/microstack
/path/to/MicroStack/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 644 user group
}
```

**View Logs in Real-Time**:
```bash
# Frontend logs
tail -f logs/frontend.log

# Celery logs (all workers)
tail -f logs/celery.log

# Search for errors
grep -i error logs/*.log

# Count errors per service
grep -c ERROR logs/*.log
```

### 11.2 Health Check Routes

**Health Check Endpoints**:

```python
# Frontend (Port 8000)
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "frontend-service",
        "port": 8000,
        "version": "2.0.0",
        "uptime": get_uptime_seconds()
    }

# Auth (Port 8001)
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "auth-service",
        "port": 8001,
        "database": check_db_connection()
    }

# Survey (Port 8002)
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "survey-service",
        "port": 8002
    }

# Response (Port 8003)
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "response-service",
        "port": 8003
    }
```

**Health Check Script**:
```bash
#!/bin/bash
# scripts/health_check.sh

services=("8000:Frontend" "8001:Auth" "8002:Survey" "8003:Response")

for service in "${services[@]}"; do
    IFS=':' read -r port name <<< "$service"
    response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port/health)

    if [ "$response" == "200" ]; then
        echo "✓ $name service (Port $port): OK"
    else
        echo "✗ $name service (Port $port): FAILED (HTTP $response)"
    fi
done

# Check Redis
redis-cli ping > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✓ Redis: OK"
else
    echo "✗ Redis: FAILED"
fi

# Check Celery workers
celery_workers=$(celery -A celery_config inspect active 2>/dev/null | grep -c "celery@")
if [ "$celery_workers" -gt 0 ]; then
    echo "✓ Celery Workers: $celery_workers active"
else
    echo "✗ Celery Workers: FAILED (no workers)"
fi
```

### 11.3 Monitoring Tools

**Recommended Tools**:

1. **Uptime Monitoring**:
   - **UptimeRobot** (free): Monitor HTTP endpoints every 5 minutes
   - **Pingdom**: Advanced monitoring with detailed reports
   - **StatusCake**: Multi-location monitoring

2. **Application Performance Monitoring (APM)**:
   - **New Relic**: Full-stack observability
   - **Datadog**: Infrastructure and application monitoring
   - **Sentry**: Error tracking and performance monitoring

3. **Log Aggregation**:
   - **ELK Stack** (Elasticsearch, Logstash, Kibana): Self-hosted log analysis
   - **Papertrail**: Cloud-based log management
   - **Loggly**: Real-time log analysis

4. **Metrics & Dashboards**:
   - **Prometheus + Grafana**: Open-source monitoring and visualization
   - **Netdata**: Real-time performance monitoring

**Basic Prometheus Setup**:
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'microstack'
    static_configs:
      - targets:
        - 'localhost:8000'
        - 'localhost:8001'
        - 'localhost:8002'
        - 'localhost:8003'
```

### 11.4 Common Troubleshooting

**Issue: Frontend service won't start (Port 8000 in use)**

```bash
# Find process using port 8000
lsof -ti:8000

# Kill process
kill -9 $(lsof -ti:8000)

# Restart service
cd services/frontend
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```

**Issue: Emails not sending**

```bash
# 1. Check Celery worker is running
ps aux | grep celery

# 2. Check Redis connection
redis-cli ping

# 3. Check SMTP credentials
echo $SMTP_USERNAME
echo $SMTP_PASSWORD

# 4. View Celery logs
tail -f logs/celery.log

# 5. Restart Celery worker
pkill -f celery
cd services/email-service
../../venv/bin/celery -A celery_config worker --loglevel=info
```

**Issue: Database locked (SQLite)**

```bash
# Check for stale locks
fuser email_logs.db

# Kill processes holding lock
fuser -k email_logs.db

# Alternative: Switch to PostgreSQL for production
```

**Issue: High CPU usage**

```bash
# Check top processes
top -o %CPU

# Check service resource usage
ps aux | grep uvicorn
ps aux | grep celery

# Restart services
./run-all.sh restart
```

**Issue: Admin dashboard shows no data**

```bash
# 1. Verify database has data
cd services/email-service
../../venv/bin/python -c "
from database import SessionLocal, EmailLog, PaymentLog
db = SessionLocal()
print('Emails:', db.query(EmailLog).count())
print('Payments:', db.query(PaymentLog).count())
db.close()
"

# 2. Seed demo data if empty
../../venv/bin/python ../../scripts/seed_demo_data.py

# 3. Check frontend is using correct database path
cat services/frontend/main.py | grep DATABASE_URL
```

### 11.5 Backup & Recovery

**Database Backup Script**:
```bash
#!/bin/bash
# scripts/backup_db.sh

BACKUP_DIR="/backups/microstack"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup SQLite databases
cp email_logs.db $BACKUP_DIR/email_logs_$DATE.db
cp services/auth-service/users.db $BACKUP_DIR/users_$DATE.db
cp services/survey-service/surveys.db $BACKUP_DIR/surveys_$DATE.db

# Compress backups
tar -czf $BACKUP_DIR/microstack_backup_$DATE.tar.gz $BACKUP_DIR/*_$DATE.db

# Delete old backups (keep last 7 days)
find $BACKUP_DIR -name "microstack_backup_*.tar.gz" -mtime +7 -delete

echo "Backup completed: microstack_backup_$DATE.tar.gz"
```

**Automated Daily Backups** (cron job):
```bash
# Add to crontab: crontab -e
0 2 * * * /path/to/MicroStack/scripts/backup_db.sh
```

**Restore from Backup**:
```bash
# Stop services
./run-all.sh stop

# Restore database
tar -xzf /backups/microstack/microstack_backup_20251029_020000.tar.gz
cp /backups/microstack/email_logs_20251029_020000.db email_logs.db

# Restart services
./run-all.sh start
```

---

## 12. Future Improvements

### 12.1 AI-Based Feedback Analysis

**Planned Features**:
- Sentiment analysis on text feedback (positive/negative/neutral)
- Topic clustering (identify common themes)
- Automated response suggestions
- Predictive analytics (churn prediction based on NPS)

**Technology Stack**:
- **OpenAI API** or **Hugging Face Transformers**
- **spaCy** for NLP preprocessing
- **Scikit-learn** for clustering

**Example Sentiment Analysis**:
```python
from transformers import pipeline

sentiment_analyzer = pipeline("sentiment-analysis")

def analyze_feedback(text: str):
    result = sentiment_analyzer(text)[0]
    return {
        "sentiment": result["label"],  # POSITIVE or NEGATIVE
        "confidence": result["score"]
    }
```

### 12.2 Real-Time Dashboards

**Planned Features**:
- WebSocket connections for live updates
- Real-time notification of new feedback
- Live visitor tracking on feedback widgets

**Technology**:
```python
from fastapi import WebSocket

@app.websocket("/ws/admin/live-stats")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await get_live_stats()
        await websocket.send_json(data)
        await asyncio.sleep(5)  # Update every 5 seconds
```

### 12.3 Multi-Language Support

**Planned Features**:
- i18n for frontend (English, Spanish, Portuguese, French, German)
- Auto-translate feedback responses
- Language-specific email templates

**Technology**:
- **Flask-Babel** or **gettext** for translations
- **Google Translate API** for auto-translation

### 12.4 Mobile PWA Version

**Planned Features**:
- Progressive Web App for mobile devices
- Offline mode for surveys
- Push notifications for new responses

**Technology**:
- **Service Workers** for offline support
- **Web App Manifest** for install prompt
- **Push API** for notifications

### 12.5 Additional Integrations

**Planned Integrations**:
- **Slack**: Send notifications to Slack channels
- **Zapier**: Connect with 3,000+ apps
- **Google Analytics**: Track widget interactions
- **Salesforce**: Sync feedback with CRM
- **Jira**: Auto-create tickets from negative feedback

### 12.6 Advanced Analytics

**Planned Features**:
- Cohort analysis (segment users by behavior)
- Funnel analysis (track conversion paths)
- A/B testing for feedback widgets
- Custom reports builder

### 12.7 White-Label Solution

**Planned Features**:
- Custom branding (logo, colors, domain)
- Remove MicroStack branding for Corporate plan
- Custom email templates per client

### 12.8 API Rate Limiting & Throttling

**Planned Features**:
- Per-user API quotas based on plan
- API key management dashboard
- Usage analytics

### 12.9 Enhanced Security

**Planned Features**:
- Two-factor authentication (2FA)
- SSO integration (SAML, OAuth)
- IP whitelisting for admin panel
- Audit logs for all admin actions

---

## Appendix

### A. Glossary

- **NPS**: Net Promoter Score - Customer satisfaction metric (0-10 scale)
- **JWT**: JSON Web Token - Authentication token format
- **SMTP**: Simple Mail Transfer Protocol - Email sending protocol
- **ORM**: Object-Relational Mapping - Database abstraction layer
- **API**: Application Programming Interface - Programmatic interface to services
- **CORS**: Cross-Origin Resource Sharing - Browser security mechanism
- **Celery**: Distributed task queue for Python
- **Redis**: In-memory data store used as message broker
- **SQLAlchemy**: Python SQL toolkit and ORM
- **Uvicorn**: ASGI web server for FastAPI
- **Jinja2**: Templating engine for Python
- **Bootstrap**: CSS framework for responsive design

### B. Useful Links

- **FastAPI Documentation**: https://fastapi.tiangolo.com/
- **Celery Documentation**: https://docs.celeryproject.org/
- **Chart.js Documentation**: https://www.chartjs.org/docs/
- **Bootstrap Documentation**: https://getbootstrap.com/docs/
- **SQLAlchemy Documentation**: https://docs.sqlalchemy.org/
- **Redis Documentation**: https://redis.io/documentation

### C. Contact & Support

**Development Team**: GoldenGlow IT Solutions
**Project Lead**: Natalia Barros
**Email**: support@goldenglow-it.com
**Repository**: https://github.com/goldenglow-it/microstack

**For Issues**:
- Bug reports: Create an issue on GitHub
- Feature requests: Email product team
- Security vulnerabilities: security@goldenglow-it.com

---

**Document Version**: 2.0.0
**Last Updated**: October 29, 2025
**Next Review**: January 2026

---

_Generated with MicroStack Documentation System_
_© 2025 GoldenGlow IT Solutions. All rights reserved._
