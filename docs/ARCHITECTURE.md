# MicroStack System Architecture

Comprehensive architecture documentation for the MicroStack SaaS platform.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [System Context](#system-context)
3. [Microservices Architecture](#microservices-architecture)
4. [Data Flow](#data-flow)
5. [Authentication Flow](#authentication-flow)
6. [Email System Architecture](#email-system-architecture)
7. [Payment Processing Flow](#payment-processing-flow)
8. [Database Schema](#database-schema)
9. [Technology Stack](#technology-stack)
10. [Deployment Architecture](#deployment-architecture)
11. [Security Architecture](#security-architecture)
12. [Scalability Considerations](#scalability-considerations)

---

## Architecture Overview

MicroStack follows a **microservices architecture pattern**, where the system is divided into independent services that communicate via HTTP REST APIs. Each service is responsible for a specific business capability and can be developed, deployed, and scaled independently.

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USERS / CLIENTS                           │
│                    (Web Browsers, Mobile Apps)                      │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             │ HTTPS
                             │
                             ▼
         ┌───────────────────────────────────────────┐
         │         NGINX Reverse Proxy               │
         │      (Optional - Production Only)         │
         │    - SSL Termination                      │
         │    - Load Balancing                       │
         │    - Request Routing                      │
         └────────────────┬──────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
┌─────────────────┐ ┌──────────┐ ┌──────────────┐
│  Frontend       │ │  Auth    │ │  Survey      │
│  Service        │ │  Service │ │  Service     │
│  Port 8000      │ │  8001    │ │  8002        │
└────────┬────────┘ └────┬─────┘ └──────────────┘
         │               │
         │               │
         │               ▼
         │      ┌─────────────────┐
         │      │  Response       │
         │      │  Service        │
         │      │  Port 8003      │
         │      └─────────────────┘
         │
         │
         ▼
┌─────────────────────────────┐
│   Email Service             │
│   - SMTP Integration        │
│   - Celery Task Queue       │
└──────────┬──────────────────┘
           │
           ▼
    ┌──────────────┐
    │    Redis     │
    │  Port 6379   │
    │ (Message     │
    │  Broker)     │
    └──────────────┘

           │
           ▼
    ┌──────────────────┐
    │  Database        │
    │  - SQLite (Dev)  │
    │  - PostgreSQL    │
    │    (Production)  │
    └──────────────────┘
```

### Core Principles

1. **Separation of Concerns** - Each service handles a specific domain
2. **Loose Coupling** - Services communicate via well-defined APIs
3. **Independent Deployment** - Services can be deployed separately
4. **Technology Diversity** - Each service can use appropriate tech stack
5. **Fault Isolation** - Failure in one service doesn't cascade
6. **Scalability** - Services can be scaled independently based on load

---

## System Context

### System Boundary

```
┌────────────────────────────────────────────────────────────────────┐
│                        MicroStack Platform                         │
│                                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   Frontend   │  │     Auth     │  │    Survey    │            │
│  │   Service    │  │   Service    │  │   Service    │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   Response   │  │    Email     │  │   Payment    │            │
│  │   Service    │  │   Service    │  │   Service    │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                    │
└───────┬────────────────────┬────────────────────┬─────────────────┘
        │                    │                    │
        │                    │                    │
        ▼                    ▼                    ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Gmail     │      │  Database   │      │   Redis     │
│   SMTP      │      │  (SQLite/   │      │  (Message   │
│   Server    │      │  PostgreSQL)│      │   Broker)   │
└─────────────┘      └─────────────┘      └─────────────┘

      EXTERNAL              INTERNAL            INTERNAL
```

### External Dependencies

| Dependency | Purpose | Criticality |
|------------|---------|-------------|
| **Gmail SMTP** | Email delivery | High - Required for notifications |
| **PostgreSQL** | Production database | High - Required for production |
| **Redis** | Task queue broker | High - Required for async tasks |

### User Interactions

```
┌─────────────┐
│ End User    │
└──────┬──────┘
       │
       │ 1. Browse website
       ▼
┌─────────────┐
│  Frontend   │
│  Service    │
└──────┬──────┘
       │
       │ 2. Register / Login
       ▼
┌─────────────┐
│    Auth     │◄────── 3. JWT Token
│  Service    │
└─────────────┘
       │
       │ 4. Access protected resources
       ▼
┌─────────────┐
│   Survey /  │
│  Response   │
│  Services   │
└──────┬──────┘
       │
       │ 5. Submit payment
       ▼
┌─────────────┐
│   Payment   │────► Email notification
│  Processing │       queued via Celery
└─────────────┘
```

---

## Microservices Architecture

### Service Inventory

#### 1. Frontend Service (Port 8000)

**Responsibilities:**
- Serve HTML pages and static assets
- Handle web UI routing
- Process API requests from frontend
- Admin dashboard for analytics
- Payment processing
- Email notification triggers

**Technology:**
- FastAPI (Python)
- Jinja2 templates
- Bootstrap 5 CSS
- JavaScript for client-side interactivity

**Key Endpoints:**
- `/` - Landing page
- `/pricing` - Pricing page
- `/signup` - Registration
- `/admin/stats` - Admin dashboard
- `/api/payment/complete` - Payment processing
- `/api/admin/*` - Admin API endpoints

**Dependencies:**
- Auth Service (for JWT verification)
- Email Service (for sending emails)
- Database (SQLite/PostgreSQL)

---

#### 2. Auth Service (Port 8001)

**Responsibilities:**
- User registration
- User authentication (login)
- JWT token generation
- JWT token verification
- User management
- Password hashing
- Session management

**Technology:**
- FastAPI (Python)
- JWT (python-jose)
- bcrypt (passlib)
- In-memory database (development)
- PostgreSQL (production)

**Key Endpoints:**
- `POST /register` - User registration
- `POST /login` - User login (OAuth2)
- `POST /signup` - Simplified registration
- `POST /login-email` - Email-based login
- `POST /verify-token` - Token validation
- `GET /users/me` - Get current user
- `GET /admin/users` - Admin user management

**Security Features:**
- Password hashing with bcrypt
- JWT token with expiration
- Secure token signing
- Token verification for inter-service calls

---

#### 3. Survey Service (Port 8002)

**Responsibilities:**
- Create feedback surveys
- List available surveys
- Survey metadata management

**Technology:**
- FastAPI (Python)
- In-memory storage (development)

**Key Endpoints:**
- `POST /surveys` - Create survey
- `GET /surveys` - List surveys
- `GET /health` - Health check

**Data Model:**
```python
{
  "id": int,
  "title": str,
  "description": str
}
```

---

#### 4. Response Service (Port 8003)

**Responsibilities:**
- Submit survey responses
- Retrieve survey responses
- Response analytics

**Technology:**
- FastAPI (Python)
- In-memory storage (development)

**Key Endpoints:**
- `POST /responses` - Submit response
- `GET /responses/{survey_id}` - Get responses
- `GET /health` - Health check

**Data Model:**
```python
{
  "survey_id": int,
  "user": str,
  "answer": str
}
```

---

#### 5. Email Service

**Responsibilities:**
- Send registration welcome emails
- Send payment confirmation emails
- Email template rendering
- Email delivery via SMTP
- Email logging and tracking
- Retry failed emails

**Technology:**
- Celery (task queue)
- Redis (message broker)
- SMTP (Gmail or SendGrid)
- Jinja2 (template engine)
- SQLAlchemy (database ORM)

**Async Tasks:**
- `send_registration_email_task`
- `send_payment_confirmation_email_task`

**Email Templates:**
- Registration welcome email
- Payment confirmation email

**Database Tables:**
- `email_logs` - Email delivery tracking
- `payment_logs` - Payment transactions
- `stats_daily` - Daily aggregated statistics

---

### Service Communication Patterns

#### Synchronous Communication (HTTP REST)

Services communicate via HTTP REST APIs for real-time requests.

```
┌──────────────┐                    ┌──────────────┐
│   Frontend   │                    │     Auth     │
│   Service    │                    │   Service    │
└──────┬───────┘                    └──────┬───────┘
       │                                   │
       │  POST /verify-token               │
       │  {token: "eyJhbG..."}             │
       │───────────────────────────────────►
       │                                   │
       │  Response: {valid: true}          │
       │◄───────────────────────────────────
       │                                   │
```

#### Asynchronous Communication (Celery + Redis)

Email sending is handled asynchronously to avoid blocking API responses.

```
┌──────────────┐     ┌─────────┐     ┌──────────────┐     ┌──────────┐
│   Frontend   │     │  Redis  │     │    Celery    │     │   SMTP   │
│   Service    │     │ Message │     │    Worker    │     │  Server  │
│              │     │  Broker │     │              │     │          │
└──────┬───────┘     └────┬────┘     └──────┬───────┘     └────┬─────┘
       │                  │                  │                  │
       │ 1. Queue email   │                  │                  │
       │──────────────────►                  │                  │
       │                  │                  │                  │
       │ 2. Return OK     │                  │                  │
       │◄──────────────────                  │                  │
       │                  │                  │                  │
       │                  │ 3. Fetch task    │                  │
       │                  │◄─────────────────│                  │
       │                  │                  │                  │
       │                  │                  │ 4. Send email    │
       │                  │                  │──────────────────►
       │                  │                  │                  │
       │                  │                  │ 5. Delivery OK   │
       │                  │                  │◄──────────────────
       │                  │                  │                  │
       │                  │ 6. Log result    │                  │
       │                  │◄─────────────────│                  │
```

**Benefits:**
- Non-blocking API responses
- Retry mechanism for failed emails
- Scalable email processing
- Email delivery tracking

---

## Data Flow

### User Registration Flow

```
1. User fills registration form
   │
   ▼
2. POST /api/registration/complete
   {user_name, user_email}
   │
   ▼
3. Frontend validates input
   │
   ▼
4. Queue welcome email (Celery task)
   │
   ├──► 5. Email task queued in Redis
   │    │
   │    ▼
   │    6. Celery worker picks up task
   │    │
   │    ▼
   │    7. Send email via SMTP
   │    │
   │    ▼
   │    8. Log email status to DB
   │
   ▼
9. Return success response to user
   {success: true, message: "Registration complete!"}
```

### Payment Processing Flow

```
1. User selects plan and fills payment form
   │
   ▼
2. Client-side validation (Luhn algorithm for card)
   │
   ▼
3. POST /api/payment/complete
   {user_name, user_email, plan_name, amount, payment_method}
   │
   ▼
4. Backend validates payment data
   │
   ▼
5. Generate transaction ID
   │
   ▼
6. Save to payment_logs table
   │
   ├──► 7. Queue confirmation email (Celery)
   │    │
   │    ▼
   │    8. Email sent asynchronously
   │
   ▼
9. Return success with transaction_id
   {success: true, transaction_id: "TXN-XXX"}
   │
   ▼
10. Frontend shows success message
```

### Admin Analytics Flow

```
1. Admin visits /admin/stats
   │
   ▼
2. Dashboard loads Chart.js
   │
   ▼
3. JavaScript fetches data from API
   │
   ├──► GET /api/admin/stats/summary?range=30d
   │    └──► Returns: emails_sent, revenue, etc.
   │
   ├──► GET /api/admin/stats/timeseries?metric=emails_sent
   │    └──► Returns: [{date, value}, ...]
   │
   └──► GET /api/admin/stats/breakdown?type=payments_by_method
        └──► Returns: [{label, value}, ...]
   │
   ▼
4. Charts rendered with real-time data
```

---

## Authentication Flow

### JWT Token-Based Authentication

```
┌─────────┐                ┌──────────┐                ┌──────────┐
│  User   │                │ Frontend │                │   Auth   │
│         │                │ Service  │                │ Service  │
└────┬────┘                └────┬─────┘                └────┬─────┘
     │                          │                           │
     │ 1. Enter credentials     │                           │
     │─────────────────────────►│                           │
     │                          │                           │
     │                          │ 2. POST /login            │
     │                          │   {username, password}    │
     │                          │──────────────────────────►│
     │                          │                           │
     │                          │                    3. Verify password
     │                          │                       (bcrypt)
     │                          │                           │
     │                          │                    4. Generate JWT
     │                          │                       (python-jose)
     │                          │                           │
     │                          │ 5. Return JWT token       │
     │                          │   {access_token, user}    │
     │                          │◄──────────────────────────│
     │                          │                           │
     │ 6. Store token           │                           │
     │   (localStorage/cookie)  │                           │
     │◄─────────────────────────│                           │
     │                          │                           │
     │ 7. Request protected     │                           │
     │    resource              │                           │
     │─────────────────────────►│                           │
     │                          │                           │
     │                    8. Include JWT                    │
     │                       in header                      │
     │                    Authorization:                    │
     │                    Bearer {token}                    │
     │                          │                           │
     │                    9. Verify token                   │
     │                       locally or                     │
     │                       call Auth                      │
     │                       Service                        │
     │                          │                           │
     │ 10. Return protected     │                           │
     │     resource             │                           │
     │◄─────────────────────────│                           │
```

### JWT Token Structure

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "sub": "admin",
  "user_id": 1,
  "email": "admin@microstack.com",
  "exp": 1705324800,
  "iat": 1705323000,
  "iss": "microstack-auth-service"
}
```

**Signature:**
```
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret_key
)
```

### Token Verification Flow

```
┌──────────────┐                    ┌──────────────┐
│   Service    │                    │     Auth     │
│  (Any)       │                    │   Service    │
└──────┬───────┘                    └──────┬───────┘
       │                                   │
       │ 1. Receive request with JWT       │
       │                                   │
       ├─ Option A: Verify locally         │
       │   (if shared secret)              │
       │   - Decode JWT                    │
       │   - Verify signature              │
       │   - Check expiration              │
       │                                   │
       ├─ Option B: Call Auth Service      │
       │   POST /verify-token              │
       │   {token: "eyJhbG..."}            │
       │───────────────────────────────────►
       │                                   │
       │   Response:                       │
       │   {valid: true, username: "..."}  │
       │◄───────────────────────────────────
       │                                   │
       │ 2. Process request if valid       │
       │                                   │
```

---

## Email System Architecture

### Email Processing Pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Email Processing Flow                        │
└─────────────────────────────────────────────────────────────────────┘

1. API Request                  2. Task Queue              3. Worker
┌──────────────┐               ┌──────────────┐           ┌──────────┐
│  Frontend    │               │    Redis     │           │  Celery  │
│  Service     │               │   Message    │           │  Worker  │
│              │               │   Broker     │           │          │
└──────┬───────┘               └──────┬───────┘           └────┬─────┘
       │                              │                        │
       │ send_email_task.delay()      │                        │
       │──────────────────────────────►                        │
       │                              │                        │
       │                              │ Fetch task             │
       │                              │◄───────────────────────│
       │                              │                        │
       │                              │                        │
       │                              │                   4. Render template
       │                              │                      (Jinja2)
       │                              │                        │
       │                              │                   5. Connect SMTP
       │                              │                      (Gmail/SendGrid)
       │                              │                        │
       │                              │                   6. Send email
       │                              │                        │
       │                              │                   ┌────▼─────┐
       │                              │                   │   SMTP   │
       │                              │                   │  Server  │
       │                              │                   └────┬─────┘
       │                              │                        │
       │                              │                   7. Delivery status
       │                              │                        │
       │                              │                   8. Log to DB
       │                              │                        │
       │                              │                   ┌────▼─────┐
       │                              │                   │ Database │
       │                              │                   │email_logs│
       │                              │                   └──────────┘
       │                              │                        │
       │                              │ Task complete          │
       │                              │◄───────────────────────│
       │                              │                        │
       │ Return immediately           │                        │
       │ (don't wait for email)       │                        │
       │◄──────────────────────────────                        │
```

### Email Templates

**Registration Email:**
```
Subject: Welcome to MicroStack!

Hi {user_name},

Welcome to MicroStack! We're excited to have you on board.

Get started:
- Explore our dashboard
- Create your first survey
- Invite team members

Need help? Reply to this email.

Best regards,
The MicroStack Team
```

**Payment Confirmation Email:**
```
Subject: Payment Confirmed - {plan_name} Plan

Hi {user_name},

Thank you for your payment!

Plan: {plan_name}
Amount: ${amount}
Payment Method: {payment_method}
Transaction ID: {transaction_id}

Your subscription is now active.

Questions? Contact support@microstack.com

Best regards,
The MicroStack Team
```

### Email Retry Mechanism

```
┌──────────────────────────────────────────────────┐
│          Email Retry Logic (Celery)              │
└──────────────────────────────────────────────────┘

Attempt 1: Send immediately
    │
    ├─ Success → Log as "sent" → END
    │
    └─ Failure → Retry after 60 seconds
         │
         ├─ Success → Log as "sent" → END
         │
         └─ Failure → Retry after 300 seconds (5 min)
              │
              ├─ Success → Log as "sent" → END
              │
              └─ Failure → Log as "failed" with error → END

Configuration:
- max_retries = 3
- retry_delays = [60, 300, 900]  # seconds
- exponential_backoff = False
```

---

## Payment Processing Flow

### Client-Side Validation

```javascript
// Luhn Algorithm for Card Validation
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

  return sum % 10 === 0;
}

// Validation Flow
1. User enters card number
2. Remove spaces and non-digits
3. Validate with Luhn algorithm
4. Check card length (13-19 digits)
5. Validate expiry date (MM/YY format, not expired)
6. Validate CVV (3-4 digits)
7. If all valid → Enable submit button
8. If invalid → Show error message
```

### Server-Side Payment Processing

```
┌────────────────────────────────────────────────────────────┐
│              Server-Side Payment Flow                      │
└────────────────────────────────────────────────────────────┘

1. Receive payment request
   POST /api/payment/complete
   │
   ▼
2. Validate request data
   - user_name (required, non-empty)
   - user_email (required, valid format)
   - plan_name (required, valid plan)
   - amount (required, positive number)
   - payment_method (required, valid method)
   │
   ▼
3. Generate unique transaction ID
   transaction_id = f"TXN-{uuid.uuid4().hex[:12].upper()}"
   │
   ▼
4. Create PaymentLog record
   - user_name, user_email
   - plan, amount, currency (USD)
   - method, status (completed)
   - transaction_id
   - created_at (UTC timestamp)
   │
   ▼
5. Save to database
   db.add(payment_log)
   db.commit()
   │
   ▼
6. Queue confirmation email (async)
   send_payment_confirmation_email_task.delay(
     user_name, user_email, plan_name,
     amount, payment_method
   )
   │
   ▼
7. Return success response immediately
   {
     success: true,
     message: "Payment processed successfully!",
     transaction_id: "TXN-XXX",
     amount: 29.99,
     plan: "Bootstrap"
   }
```

### Payment Plans

| Plan | Price | Features |
|------|-------|----------|
| **Bootstrap** | $29.99/mo | - 10 surveys<br>- 1,000 responses/mo<br>- Basic analytics<br>- Email support |
| **Startup** | $79.99/mo | - 50 surveys<br>- 10,000 responses/mo<br>- Advanced analytics<br>- Priority support<br>- Custom branding |
| **Corporate** | $199.99/mo | - Unlimited surveys<br>- Unlimited responses<br>- Real-time analytics<br>- 24/7 support<br>- White-label<br>- API access |

### Payment Methods Supported

- **Credit Card** (Visa, MasterCard, Amex)
- **Debit Card**
- **PayPal**
- **Payoneer**

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────────────┐
│      email_logs         │
├─────────────────────────┤
│ id (PK)                 │
│ user_id                 │
│ recipient_email         │
│ subject                 │
│ email_type              │ ─┐
│ status                  │  │
│ error_message           │  │
│ plan_name               │  │
│ amount                  │  │
│ payment_method          │  │
│ timestamp               │  │
└─────────────────────────┘  │
                             │
┌─────────────────────────┐  │
│     payment_logs        │  │
├─────────────────────────┤  │
│ id (PK)                 │  │
│ user_id                 │◄─┘ (FK relationship)
│ user_name               │
│ user_email              │
│ plan                    │
│ amount                  │
│ currency                │
│ method                  │
│ status                  │
│ transaction_id (UNIQUE) │
│ meta_json               │
│ created_at              │
└─────────────────────────┘
                             │
                             │
┌─────────────────────────┐  │
│      stats_daily        │  │
├─────────────────────────┤  │
│ id (PK)                 │  │
│ date (UNIQUE)           │◄─┘ (Aggregated from logs)
│ emails_sent             │
│ emails_failed           │
│ payments_count          │
│ revenue_total           │
│ signups_count           │
│ created_at              │
└─────────────────────────┘
```

### Table Definitions

#### email_logs

Tracks all email delivery attempts.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| user_id | VARCHAR | User identifier (can be NULL) |
| recipient_email | VARCHAR | Email recipient address |
| subject | VARCHAR | Email subject line |
| email_type | VARCHAR | Type: "registration" or "payment" |
| status | VARCHAR | Status: "sent" or "failed" |
| error_message | TEXT | Error details if failed (NULL if successful) |
| plan_name | VARCHAR | Plan name (for payment emails only) |
| amount | VARCHAR | Payment amount (for payment emails only) |
| payment_method | VARCHAR | Payment method (for payment emails only) |
| timestamp | DATETIME | Email sent timestamp (UTC) |

**Indexes:**
- `user_id` (for filtering by user)
- `recipient_email` (for filtering by email)
- `timestamp` (for time-based queries)

---

#### payment_logs

Tracks all payment transactions.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| user_id | VARCHAR | User identifier |
| user_name | VARCHAR | Customer full name |
| user_email | VARCHAR | Customer email address |
| plan | VARCHAR | Subscription plan: "bootstrap", "startup", "corporate" |
| amount | VARCHAR | Payment amount as string |
| currency | VARCHAR | Currency code (default: "USD") |
| method | VARCHAR | Payment method: "credit", "debit", "paypal", "payoneer" |
| status | VARCHAR | Payment status: "completed", "pending", "failed" |
| transaction_id | VARCHAR | Unique transaction identifier |
| meta_json | TEXT | Additional metadata as JSON string |
| created_at | DATETIME | Transaction timestamp (UTC) |

**Indexes:**
- `user_id` (for filtering by user)
- `user_email` (for filtering by email)
- `transaction_id` (UNIQUE, for transaction lookup)
- `created_at` (for time-based queries)

---

#### stats_daily

Pre-aggregated daily statistics for fast dashboard queries.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| date | VARCHAR | Date in YYYY-MM-DD format (UNIQUE) |
| emails_sent | INTEGER | Count of successful emails |
| emails_failed | INTEGER | Count of failed emails |
| payments_count | INTEGER | Count of completed payments |
| revenue_total | VARCHAR | Total revenue for the day |
| signups_count | INTEGER | Count of new registrations |
| created_at | DATETIME | Record creation timestamp |

**Indexes:**
- `date` (UNIQUE, for date-based queries)

**Purpose:**
- Pre-compute daily statistics
- Reduce query load on main tables
- Enable fast dashboard loading
- Support historical trend analysis

---

## Technology Stack

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.9+ | Primary programming language |
| **FastAPI** | 0.104+ | Modern async web framework |
| **Uvicorn** | 0.24+ | ASGI web server |
| **SQLAlchemy** | 2.0+ | ORM for database operations |
| **Celery** | 5.3+ | Distributed task queue |
| **Redis** | 6.0+ | Message broker & caching |
| **PostgreSQL** | 13+ | Production database |
| **SQLite** | 3.x | Development database |

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Jinja2** | 3.1+ | Server-side templating |
| **Bootstrap** | 5.3+ | CSS framework |
| **Chart.js** | 4.0+ | Data visualization |
| **JavaScript** | ES6+ | Client-side logic |

### Security Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **JWT** | python-jose 3.3+ | Token-based authentication |
| **bcrypt** | passlib 1.7+ | Password hashing |
| **HTTPS** | TLS 1.3 | Encrypted communication |

### DevOps Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Make** | 4.0+ | Build automation |
| **Supervisor** | 4.2+ | Process management |
| **Nginx** | 1.18+ | Reverse proxy & load balancer |
| **Docker** | 20.10+ | Containerization (optional) |
| **Git** | 2.30+ | Version control |

---

## Deployment Architecture

### Development Environment

```
┌─────────────────────────────────────────────────┐
│           Developer Laptop                      │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │    Python Virtual Environment (venv)      │ │
│  │                                           │ │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐ │ │
│  │  │Front │  │ Auth │  │Survey│  │Resp. │ │ │
│  │  │ 8000 │  │ 8001 │  │ 8002 │  │ 8003 │ │ │
│  │  └──────┘  └──────┘  └──────┘  └──────┘ │ │
│  └───────────────────────────────────────────┘ │
│                                                 │
│  ┌──────────┐  ┌───────────┐  ┌────────────┐  │
│  │  SQLite  │  │   Redis   │  │   Celery   │  │
│  │  (File)  │  │  (Local)  │  │   Worker   │  │
│  └──────────┘  └───────────┘  └────────────┘  │
└─────────────────────────────────────────────────┘
```

**Characteristics:**
- All services run on localhost
- SQLite for database (file-based)
- Redis on localhost
- No SSL/HTTPS
- No reverse proxy
- Auto-reload on code changes

---

### Production Environment (VPS)

```
┌───────────────────────────────────────────────────────────────┐
│                     Linux VPS Server                          │
│                  (Ubuntu 20.04 / Debian 11)                   │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                  NGINX (Port 80/443)                  │   │
│  │  - SSL Termination (Let's Encrypt)                   │   │
│  │  - Load Balancing                                     │   │
│  │  - Request Routing                                    │   │
│  │  - Static File Serving                                │   │
│  └───────────────────┬──────────────────────────────────┘   │
│                      │                                        │
│         ┌────────────┼───────────┐                           │
│         │            │           │                           │
│         ▼            ▼           ▼                           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Frontend │ │   Auth   │ │  Survey  │ │ Response │       │
│  │  (8000)  │ │  (8001)  │ │  (8002)  │ │  (8003)  │       │
│  │          │ │          │ │          │ │          │       │
│  │ Uvicorn  │ │ Uvicorn  │ │ Uvicorn  │ │ Uvicorn  │       │
│  │ Process  │ │ Process  │ │ Process  │ │ Process  │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│       │             │            │            │              │
│       └─────────────┴────────────┴────────────┘              │
│                      │                                        │
│               ┌──────▼───────┐                               │
│               │  Supervisor  │                               │
│               │  - Auto-start│                               │
│               │  - Auto-restart                              │
│               │  - Log management                            │
│               └──────────────┘                               │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  PostgreSQL  │  │    Redis     │  │    Celery    │      │
│  │  (Port 5432) │  │ (Port 6379)  │  │    Worker    │      │
│  │              │  │              │  │  (Background) │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              File System                              │   │
│  │  /var/www/microstack/  - Application code            │   │
│  │  /var/log/microstack/  - Application logs            │   │
│  │  /etc/nginx/          - Nginx configuration          │   │
│  │  /etc/supervisor/     - Supervisor configuration     │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────┘
```

**Characteristics:**
- Nginx as reverse proxy
- SSL/HTTPS with Let's Encrypt
- Supervisor for process management
- PostgreSQL production database
- Centralized logging
- Firewall (UFW) enabled
- Automated backups

---

### Docker Deployment

```
┌────────────────────────────────────────────────────────────────┐
│                    Docker Host                                 │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────  docker-compose.yml  ──────────────────┐ │
│  │                                                           │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │ │
│  │  │  Frontend   │  │    Auth     │  │   Survey    │     │ │
│  │  │  Container  │  │  Container  │  │  Container  │     │ │
│  │  │  (8000)     │  │  (8001)     │  │  (8002)     │     │ │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │ │
│  │                                                           │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │ │
│  │  │  Response   │  │   Celery    │  │    Nginx    │     │ │
│  │  │  Container  │  │  Container  │  │  Container  │     │ │
│  │  │  (8003)     │  │  (Worker)   │  │  (80/443)   │     │ │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │ │
│  │                                                           │ │
│  │  ┌─────────────┐  ┌─────────────┐                       │ │
│  │  │ PostgreSQL  │  │    Redis    │                       │ │
│  │  │  Container  │  │  Container  │                       │ │
│  │  │  (5432)     │  │  (6379)     │                       │ │
│  │  └─────────────┘  └─────────────┘                       │ │
│  │                                                           │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │            Docker Networks                         │ │ │
│  │  │  - microstack-backend (internal)                   │ │ │
│  │  │  - microstack-frontend (public)                    │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  │                                                           │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │            Docker Volumes                          │ │ │
│  │  │  - postgres_data (persistent database)             │ │ │
│  │  │  - redis_data (persistent cache)                   │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```

**Characteristics:**
- Isolated containers
- Easy scaling (`docker-compose up --scale auth-service=3`)
- Persistent volumes for data
- Internal networking between services
- Single command deployment
- Platform-independent

---

## Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                   Security Layers                           │
└─────────────────────────────────────────────────────────────┘

Layer 1: Network Security
┌──────────────────────────────────────┐
│ - HTTPS/TLS encryption               │
│ - Firewall (UFW)                     │
│ - Rate limiting (slowapi)            │
│ - DDoS protection (Cloudflare)       │
└──────────────────────────────────────┘
                   │
                   ▼
Layer 2: Authentication & Authorization
┌──────────────────────────────────────┐
│ - JWT token-based auth               │
│ - Password hashing (bcrypt)          │
│ - Token expiration (30 min)          │
│ - Role-based access control          │
└──────────────────────────────────────┘
                   │
                   ▼
Layer 3: Application Security
┌──────────────────────────────────────┐
│ - Input validation (Pydantic)        │
│ - SQL injection prevention (ORM)     │
│ - XSS protection                     │
│ - CORS configuration                 │
│ - CSRF protection                    │
└──────────────────────────────────────┘
                   │
                   ▼
Layer 4: Data Security
┌──────────────────────────────────────┐
│ - Encrypted database connections     │
│ - Secure credential storage          │
│ - No sensitive data in logs          │
│ - Database backups encrypted         │
└──────────────────────────────────────┘
```

### Security Best Practices

**Authentication:**
- Strong password requirements (min 6-8 chars)
- Password hashing with bcrypt (10 rounds)
- JWT tokens with expiration
- Secure token transmission (HTTPS only)

**Authorization:**
- Role-based access control (admin vs user)
- Token verification on protected endpoints
- Principle of least privilege

**Data Protection:**
- HTTPS for all production traffic
- Encrypted database connections
- No plaintext passwords
- Secure environment variable storage

**API Security:**
- Input validation with Pydantic
- SQL injection prevention (SQLAlchemy ORM)
- XSS protection (escaped templates)
- CORS whitelisting
- Rate limiting per IP

---

## Scalability Considerations

### Horizontal Scaling

**Stateless Services:**
All services are stateless and can be scaled horizontally by running multiple instances.

```
┌──────────────────────────────────────────────────────┐
│              Load Balancer (Nginx)                   │
└────────────┬────────────┬────────────┬───────────────┘
             │            │            │
      ┌──────▼────┐ ┌─────▼─────┐ ┌───▼──────┐
      │ Frontend  │ │ Frontend  │ │ Frontend │
      │ Instance 1│ │ Instance 2│ │ Instance 3│
      └───────────┘ └───────────┘ └──────────┘
```

**Scaling Strategy:**
- Frontend: Scale based on HTTP request load
- Auth: Scale based on login/registration rate
- Survey/Response: Scale based on form submission rate
- Celery Workers: Scale based on email queue length

### Vertical Scaling

**Database:**
- Upgrade to larger PostgreSQL instance
- Add read replicas for read-heavy workloads
- Use connection pooling (PgBouncer)

**Redis:**
- Upgrade to Redis instance with more memory
- Enable Redis persistence (RDB/AOF)
- Consider Redis Cluster for high availability

### Caching Strategy

**Application-Level Caching:**
```python
# Cache admin stats for 5 minutes
@cache(ttl=300)
def get_admin_stats(range="30d"):
    # Expensive database query
    return stats
```

**Database Query Optimization:**
- Use indexes on frequently queried columns
- Pre-aggregate stats in `stats_daily` table
- Implement pagination for large result sets

### Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| API Response Time (p95) | < 200ms | ~150ms |
| Email Queue Processing | < 30s | ~10s |
| Database Query Time (p95) | < 50ms | ~30ms |
| Concurrent Users | 10,000+ | Untested |
| Requests per Second | 1,000+ | Untested |

---

## Architecture Decision Records

### ADR-001: Microservices Architecture

**Status:** Accepted

**Context:**
Need to build a scalable, maintainable SaaS platform.

**Decision:**
Adopt microservices architecture with independent services for Auth, Survey, Response, and Frontend.

**Consequences:**
- ✅ Independent deployment and scaling
- ✅ Technology diversity
- ✅ Fault isolation
- ❌ Increased complexity
- ❌ Distributed system challenges

---

### ADR-002: JWT for Authentication

**Status:** Accepted

**Context:**
Need stateless authentication mechanism for microservices.

**Decision:**
Use JWT tokens for authentication with 30-minute expiration.

**Consequences:**
- ✅ Stateless (no server-side sessions)
- ✅ Scalable across services
- ✅ Standard protocol
- ❌ Cannot revoke tokens before expiration
- ❌ Tokens can be stolen if not secured

---

### ADR-003: Celery + Redis for Async Tasks

**Status:** Accepted

**Context:**
Email sending blocks API responses, affecting user experience.

**Decision:**
Use Celery task queue with Redis broker for asynchronous email processing.

**Consequences:**
- ✅ Non-blocking API responses
- ✅ Retry mechanism for failures
- ✅ Scalable email processing
- ❌ Additional infrastructure (Redis)
- ❌ Increased complexity

---

### ADR-004: SQLite for Development, PostgreSQL for Production

**Status:** Accepted

**Context:**
Need simple setup for development, robust database for production.

**Decision:**
Use SQLite for local development, PostgreSQL for production.

**Consequences:**
- ✅ Zero-config development setup
- ✅ Production-grade database
- ❌ Potential inconsistencies between dev/prod
- ❌ Migrations must support both databases

---

## Future Architecture Enhancements

### Phase 1: Enhanced Monitoring

- Implement Prometheus + Grafana
- Add distributed tracing (Jaeger/Zipkin)
- Real-time alerting (PagerDuty/OpsGenie)
- Application Performance Monitoring (APM)

### Phase 2: High Availability

- Multi-region deployment
- Database replication (master-slave)
- Redis Sentinel for HA
- Health checks and auto-recovery

### Phase 3: Advanced Features

- WebSocket support for real-time updates
- GraphQL API alongside REST
- API rate limiting per user
- Audit logging for compliance

### Phase 4: AI/ML Integration

- Sentiment analysis on survey responses
- Predictive analytics for churn
- Automated response categorization
- Chatbot for support

---

**Document Version:** 1.0
**Last Updated:** 2025-01-15
**Authors:** MicroStack Development Team

For implementation details, see:
- [PROJECT-DOCUMENTATION.md](./PROJECT-DOCUMENTATION.md)
- [API-REFERENCE.md](./API-REFERENCE.md)
- [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md)
