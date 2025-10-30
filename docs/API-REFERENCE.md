# MicroStack API Reference

Complete API reference for all MicroStack microservices.

---

## Table of Contents

1. [Frontend Service (Port 8000)](#frontend-service-port-8000)
   - [Web Pages](#web-pages)
   - [API Endpoints](#api-endpoints)
   - [Admin Statistics API](#admin-statistics-api)
2. [Auth Service (Port 8001)](#auth-service-port-8001)
3. [Survey Service (Port 8002)](#survey-service-port-8002)
4. [Response Service (Port 8003)](#response-service-port-8003)
5. [Error Codes](#error-codes)
6. [Authentication](#authentication)

---

## Frontend Service (Port 8000)

The frontend service serves web pages and provides API endpoints for payments, emails, and admin statistics.

**Base URL**: `http://localhost:8000`

### Web Pages

All web page routes return HTML responses rendered with Jinja2 templates.

#### Homepage and General

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Main SaaS landing page |
| GET | `/health` | Health check endpoint |
| GET | `/about` | About page |
| GET | `/contact` | Contact page |
| GET | `/support` | Support page |

**Example: Health Check**
```bash
curl http://localhost:8000/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "frontend-service",
  "port": 8000,
  "version": "2.0.0"
}
```

#### Product Pages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/product/overview` | Product overview with feature cards |
| GET | `/product/feedback-forms` | Feedback forms feature page |
| GET | `/product/visual-feedback` | Visual feedback feature page |
| GET | `/product/triggering-feedback` | Triggering feedback feature page |
| GET | `/product/collecting-feedback` | Collecting feedback feature page |
| GET | `/product/integrations` | Integrations page |
| GET | `/product/customers` | Customer stories page |
| GET | `/product/not-a-cx-platform` | Article: MicroStack is not a CX Platform |
| GET | `/features` | Alias for `/product/overview` |

#### Pricing & Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/pricing` | Pricing page with subscription plans |
| GET | `/trial` | Free trial registration page |
| GET | `/free-trial` | Alias for `/trial` |
| GET | `/signup` | Alias for `/free-trial` |
| GET | `/signin` | Sign in page |
| GET | `/login` | Alias for `/signin` |
| GET | `/forgot-password` | Password recovery page |
| GET | `/success` | Success page after registration |
| GET | `/dashboard` | User dashboard (requires authentication) |
| GET | `/admin` | Admin panel page (requires admin auth) |

#### Case Studies & Content

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/blog` | Blog homepage |
| GET | `/blog/best-website-feedback-forms-2022` | Blog article about feedback forms |
| GET | `/case-studies/clinical-skills-pro` | Clinical Skills Pro case study |
| GET | `/case-studies/aicpa` | AICPA case study |
| GET | `/demo` | Book a demo page |

---

### API Endpoints

#### Contact Form Submission

Submit contact form messages.

**Endpoint:** `POST /api/contact`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I would like more information about your services"
}
```

**Request Schema:**
- `name` (string, required) - Contact name
- `email` (string, required) - Valid email address
- `message` (string, required) - Message content

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thank you for contacting us! We'll get back to you soon.",
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "message": "I would like more information"
  }'
```

---

#### Demo Booking

Book a product demonstration.

**Endpoint:** `POST /api/demo/book`

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "company": "Tech Corp",
  "phone": "+1234567890",
  "date": "2024-01-20",
  "time": "14:00",
  "message": "Interested in enterprise plan",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Request Schema:**
- `name` (string, required) - Contact name
- `email` (string, required) - Valid email
- `company` (string, required) - Company name
- `phone` (string, optional) - Phone number
- `date` (string, required) - Preferred date (YYYY-MM-DD)
- `time` (string, required) - Preferred time (HH:MM)
- `message` (string, optional) - Additional notes
- `timestamp` (string, required) - Request timestamp

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Demo scheduled successfully!",
  "booking_id": "DEMO-20240115103000",
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/demo/book \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@company.com",
    "company": "Tech Corp",
    "phone": "+1234567890",
    "date": "2024-01-20",
    "time": "14:00",
    "message": "Interested in enterprise plan",
    "timestamp": "2024-01-15T10:30:00Z"
  }'
```

---

#### Feedback Submission

Submit user feedback from forms.

**Endpoint:** `POST /api/feedback/submit`

**Request Body:**
```json
{
  "rating": 5,
  "feedback": "Great product! Very intuitive.",
  "email": "user@example.com"
}
```

**Request Schema:**
- `rating` (integer, required) - Rating value (1-5)
- `feedback` (string, required) - Feedback text
- `email` (string, optional) - User email

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thank you for your feedback!",
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/feedback/submit \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "feedback": "Great product!",
    "email": "user@example.com"
  }'
```

---

#### Payment Completion

Process payment and send confirmation email.

**Endpoint:** `POST /api/payment/complete`

**Request Body:**
```json
{
  "user_name": "John Doe",
  "user_email": "john@example.com",
  "plan_name": "Bootstrap",
  "amount": 29.99,
  "payment_method": "credit"
}
```

**Request Schema:**
- `user_name` (string, required) - Customer name
- `user_email` (string, required) - Customer email
- `plan_name` (string, required) - Plan name (Bootstrap, Startup, Corporate)
- `amount` (float, required) - Payment amount
- `payment_method` (string, required) - Payment method (credit, debit, paypal, payoneer)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Payment processed successfully! Confirmation email sent.",
  "timestamp": "2024-01-15T10:30:00.123456",
  "plan": "Bootstrap",
  "amount": 29.99,
  "transaction_id": "TXN-A1B2C3D4E5F6"
}
```

**Response (500 Error):**
```json
{
  "success": false,
  "message": "Payment processing failed: [error details]"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/payment/complete \
  -H "Content-Type: application/json" \
  -d '{
    "user_name": "John Doe",
    "user_email": "john@example.com",
    "plan_name": "Bootstrap",
    "amount": 29.99,
    "payment_method": "credit"
  }'
```

**Notes:**
- Payment is logged to the `payment_logs` database table
- Confirmation email is sent asynchronously via Celery
- Transaction ID is generated automatically
- Email is queued immediately, endpoint returns success before email is sent

---

#### Registration Completion

Complete user registration and send welcome email.

**Endpoint:** `POST /api/registration/complete`

**Request Body:**
```json
{
  "user_name": "Jane Smith",
  "user_email": "jane@example.com"
}
```

**Request Schema:**
- `user_name` (string, required) - User's full name
- `user_email` (string, required) - User's email address

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Registration complete! Welcome email sent.",
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/registration/complete \
  -H "Content-Type: application/json" \
  -d '{
    "user_name": "Jane Smith",
    "user_email": "jane@example.com"
  }'
```

**Notes:**
- Welcome email is sent asynchronously via Celery task
- Email is logged in `email_logs` database table
- Endpoint returns immediately, email is processed in background

---

### Admin Statistics API

The Admin API provides analytics and monitoring endpoints for the MicroStack platform.

#### Stats Dashboard Page

**Endpoint:** `GET /admin/stats`

Returns the admin statistics dashboard HTML page.

**cURL Example:**
```bash
curl http://localhost:8000/admin/stats
```

---

#### Summary Statistics

Get aggregated summary statistics for dashboard cards.

**Endpoint:** `GET /api/admin/stats/summary`

**Query Parameters:**
- `range` (string, optional) - Time range: `"24h"`, `"7d"`, or `"30d"` (default: `"30d"`)

**Request Example:**
```bash
curl "http://localhost:8000/api/admin/stats/summary?range=30d"
```

**Response (200 OK):**
```json
{
  "success": true,
  "range": "30d",
  "data": {
    "emails_sent": 145,
    "emails_failed": 5,
    "success_rate": 96.67,
    "payments_count": 73,
    "revenue": 5487.25,
    "trials_started": 48
  }
}
```

**Response Fields:**
- `emails_sent` (int) - Total emails successfully sent
- `emails_failed` (int) - Total emails failed
- `success_rate` (float) - Email delivery success rate percentage
- `payments_count` (int) - Total completed payments
- `revenue` (float) - Total revenue in USD
- `trials_started` (int) - Total free trial signups (registration emails)

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

---

#### Time Series Data

Get time series data for charts (line/area charts).

**Endpoint:** `GET /api/admin/stats/timeseries`

**Query Parameters:**
- `metric` (string, required) - Metric to fetch: `"emails_sent"`, `"emails_failed"`, `"payments"`, `"revenue"`, `"signups"`
- `range` (string, optional) - Time range: `"7d"` or `"30d"` (default: `"30d"`)

**Request Example:**
```bash
curl "http://localhost:8000/api/admin/stats/timeseries?metric=emails_sent&range=7d"
```

**Response (200 OK):**
```json
{
  "success": true,
  "metric": "emails_sent",
  "range": "7d",
  "data": [
    {
      "date": "2024-01-08",
      "value": 12
    },
    {
      "date": "2024-01-09",
      "value": 15
    },
    {
      "date": "2024-01-10",
      "value": 18
    },
    {
      "date": "2024-01-11",
      "value": 14
    },
    {
      "date": "2024-01-12",
      "value": 20
    },
    {
      "date": "2024-01-13",
      "value": 17
    },
    {
      "date": "2024-01-14",
      "value": 19
    }
  ]
}
```

**Available Metrics:**
- `emails_sent` - Number of successfully sent emails per day
- `emails_failed` - Number of failed emails per day
- `payments` - Number of completed payments per day
- `revenue` - Total revenue per day (in USD)
- `signups` - Number of new signups per day

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

---

#### Breakdown Data

Get breakdown data for pie/donut charts.

**Endpoint:** `GET /api/admin/stats/breakdown`

**Query Parameters:**
- `type` (string, required) - Breakdown type: `"emails_by_type"`, `"payments_by_plan"`, `"payments_by_method"`
- `range` (string, optional) - Time range: `"7d"` or `"30d"` (default: `"30d"`)

**Request Example:**
```bash
curl "http://localhost:8000/api/admin/stats/breakdown?type=payments_by_method&range=30d"
```

**Response (200 OK):**
```json
{
  "success": true,
  "type": "payments_by_method",
  "range": "30d",
  "data": [
    {
      "label": "Credit",
      "value": 32
    },
    {
      "label": "Debit",
      "value": 18
    },
    {
      "label": "Paypal",
      "value": 15
    },
    {
      "label": "Payoneer",
      "value": 8
    }
  ]
}
```

**Available Breakdown Types:**

1. **emails_by_type** - Email distribution by type (registration vs payment)
```json
{
  "data": [
    {"label": "Registration", "value": 45},
    {"label": "Payment", "value": 105}
  ]
}
```

2. **payments_by_plan** - Payment distribution by subscription plan
```json
{
  "data": [
    {"label": "Bootstrap", "value": 28},
    {"label": "Startup", "value": 32},
    {"label": "Corporate", "value": 13}
  ]
}
```

3. **payments_by_method** - Payment distribution by payment method
```json
{
  "data": [
    {"label": "Credit", "value": 32},
    {"label": "Debit", "value": 18},
    {"label": "Paypal", "value": 15},
    {"label": "Payoneer", "value": 8}
  ]
}
```

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

---

#### Email Logs

Get paginated email logs with optional filters.

**Endpoint:** `GET /api/admin/emails`

**Query Parameters:**
- `limit` (int, optional) - Number of records per page (default: 25)
- `offset` (int, optional) - Pagination offset (default: 0)
- `status` (string, optional) - Filter by status: `"sent"` or `"failed"`
- `email_type` (string, optional) - Filter by type: `"registration"` or `"payment"`

**Request Example:**
```bash
# Get first 25 email logs
curl "http://localhost:8000/api/admin/emails?limit=25&offset=0"

# Get only failed emails
curl "http://localhost:8000/api/admin/emails?status=failed"

# Get payment confirmation emails
curl "http://localhost:8000/api/admin/emails?email_type=payment"
```

**Response (200 OK):**
```json
{
  "success": true,
  "total": 150,
  "logs": [
    {
      "id": 148,
      "user_id": "user_5432",
      "recipient_email": "john.doe@gmail.com",
      "subject": "Payment Confirmed - Welcome to MicroStack",
      "email_type": "payment",
      "status": "sent",
      "error_message": null,
      "plan_name": "startup",
      "amount": "79.99",
      "payment_method": "credit",
      "timestamp": "2024-01-15T10:25:30.123456"
    },
    {
      "id": 147,
      "user_id": "user_8821",
      "recipient_email": "alice.williams@company.com",
      "subject": "Registration Successful - Welcome to MicroStack",
      "email_type": "registration",
      "status": "sent",
      "error_message": null,
      "plan_name": null,
      "amount": null,
      "payment_method": null,
      "timestamp": "2024-01-15T09:15:22.654321"
    },
    {
      "id": 146,
      "user_id": "user_3321",
      "recipient_email": "bob.johnson@outlook.com",
      "subject": "Payment Confirmed - Welcome to MicroStack",
      "email_type": "payment",
      "status": "failed",
      "error_message": "SMTP connection timeout",
      "plan_name": "bootstrap",
      "amount": "29.99",
      "payment_method": "paypal",
      "timestamp": "2024-01-15T08:42:15.987654"
    }
  ]
}
```

**Response Fields:**
- `total` (int) - Total number of email logs matching filters
- `logs` (array) - Array of email log objects

**Email Log Object:**
- `id` (int) - Log entry ID
- `user_id` (string) - User ID (can be null for guest users)
- `recipient_email` (string) - Email recipient
- `subject` (string) - Email subject line
- `email_type` (string) - Type: "registration" or "payment"
- `status` (string) - Status: "sent" or "failed"
- `error_message` (string|null) - Error details if failed
- `plan_name` (string|null) - Plan name (for payment emails)
- `amount` (string|null) - Payment amount (for payment emails)
- `payment_method` (string|null) - Payment method (for payment emails)
- `timestamp` (string) - ISO 8601 timestamp

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

---

#### Payment Logs

Get paginated payment logs with optional filters.

**Endpoint:** `GET /api/admin/payments`

**Query Parameters:**
- `limit` (int, optional) - Number of records per page (default: 25)
- `offset` (int, optional) - Pagination offset (default: 0)
- `plan` (string, optional) - Filter by plan: `"bootstrap"`, `"startup"`, `"corporate"`
- `method` (string, optional) - Filter by payment method: `"credit"`, `"debit"`, `"paypal"`, `"payoneer"`

**Request Example:**
```bash
# Get first 25 payment logs
curl "http://localhost:8000/api/admin/payments?limit=25&offset=0"

# Get Bootstrap plan payments
curl "http://localhost:8000/api/admin/payments?plan=bootstrap"

# Get PayPal payments
curl "http://localhost:8000/api/admin/payments?method=paypal"
```

**Response (200 OK):**
```json
{
  "success": true,
  "total": 73,
  "payments": [
    {
      "id": 73,
      "user_id": "user_9876",
      "user_name": "Charlie Brown",
      "user_email": "charlie.brown@startup.io",
      "plan": "corporate",
      "amount": "199.99",
      "currency": "USD",
      "method": "credit",
      "status": "completed",
      "transaction_id": "TXN-A1B2C3D4E5F6",
      "meta_json": null,
      "created_at": "2024-01-15T10:30:45.123456"
    },
    {
      "id": 72,
      "user_id": "user_5543",
      "user_name": "Bob Johnson",
      "user_email": "bob.johnson@company.com",
      "plan": "startup",
      "amount": "79.99",
      "currency": "USD",
      "method": "paypal",
      "status": "completed",
      "transaction_id": "TXN-Z9Y8X7W6V5U4",
      "meta_json": null,
      "created_at": "2024-01-15T09:15:22.654321"
    }
  ]
}
```

**Response Fields:**
- `total` (int) - Total number of payment logs matching filters
- `payments` (array) - Array of payment log objects

**Payment Log Object:**
- `id` (int) - Payment log ID
- `user_id` (string) - User ID
- `user_name` (string) - Customer name
- `user_email` (string) - Customer email
- `plan` (string) - Subscription plan: "bootstrap", "startup", "corporate"
- `amount` (string) - Payment amount
- `currency` (string) - Currency code (USD)
- `method` (string) - Payment method: "credit", "debit", "paypal", "payoneer"
- `status` (string) - Payment status: "completed", "pending", "failed"
- `transaction_id` (string) - Unique transaction ID
- `meta_json` (string|null) - Additional metadata as JSON string
- `created_at` (string) - ISO 8601 timestamp

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

---

#### Resend Email

Resend a specific email by ID.

**Endpoint:** `POST /api/admin/emails/{email_id}/resend`

**Path Parameters:**
- `email_id` (int, required) - Email log ID to resend

**Request Example:**
```bash
# Resend email with ID 146
curl -X POST http://localhost:8000/api/admin/emails/146/resend
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email resend queued successfully"
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Email log not found"
}
```

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

**Notes:**
- Email is queued via Celery for asynchronous sending
- Original email type (registration or payment) is preserved
- For payment emails, original plan, amount, and method are used
- For registration emails, only recipient email is used

---

#### Top Errors

Get aggregated error messages from failed emails.

**Endpoint:** `GET /api/admin/errors`

**Query Parameters:**
- `range` (string, optional) - Time range: `"7d"` or `"30d"` (default: `"30d"`)
- `limit` (int, optional) - Maximum number of errors to return (default: 10)

**Request Example:**
```bash
curl "http://localhost:8000/api/admin/errors?range=30d&limit=10"
```

**Response (200 OK):**
```json
{
  "success": true,
  "range": "30d",
  "errors": [
    {
      "message": "SMTP connection timeout",
      "count": 3
    },
    {
      "message": "Invalid email address format",
      "count": 1
    },
    {
      "message": "SMTP authentication failed",
      "count": 1
    }
  ]
}
```

**Response Fields:**
- `errors` (array) - Array of error objects sorted by count (descending)

**Error Object:**
- `message` (string) - Error message text
- `count` (int) - Number of occurrences

**Response (500 Error):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

**Notes:**
- Only failed emails with non-null error messages are included
- Results are sorted by count in descending order
- Useful for identifying common email delivery issues

---

## Auth Service (Port 8001)

The authentication service handles user registration, login, JWT token generation and verification.

**Base URL**: `http://localhost:8001`

### Service Status

**Endpoint:** `GET /`

Get service status and information.

**Request Example:**
```bash
curl http://localhost:8001/
```

**Response (200 OK):**
```json
{
  "message": "Auth Service is running!",
  "service": "auth-service",
  "version": "2.0.0",
  "status": "healthy",
  "total_users": 5,
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

---

### Health Check

**Endpoint:** `GET /health`

Health check endpoint for monitoring.

**Request Example:**
```bash
curl http://localhost:8001/health
```

**Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "auth-service",
  "port": 8001,
  "total_users": 5,
  "timestamp": "2024-01-15T10:30:00.123456"
}
```

---

### Register User

Register a new user with username, email, and password.

**Endpoint:** `POST /register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepass123",
  "full_name": "John Doe"
}
```

**Request Schema:**
- `username` (string, required) - Username (3-50 characters, must be unique)
- `email` (string, required) - Valid email address (must be unique)
- `password` (string, required) - Password (minimum 6 characters)
- `full_name` (string, optional) - User's full name

**Response (201 Created):**
```json
{
  "id": 2,
  "username": "johndoe",
  "email": "john@example.com",
  "full_name": "John Doe",
  "created_at": "2024-01-15T10:30:00.123456",
  "is_active": true
}
```

**Response (400 Bad Request):**
```json
{
  "detail": "Username 'johndoe' já está em uso"
}
```

OR

```json
{
  "detail": "Email 'john@example.com' já está cadastrado"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "securepass123",
    "full_name": "John Doe"
  }'
```

**Notes:**
- New users receive a 30-day free trial automatically
- Password is hashed using bcrypt before storage
- User is set to active by default
- Returns user data without password

---

### Login (OAuth2)

Login with username and password using OAuth2 password flow.

**Endpoint:** `POST /login`

**Request Body (form-urlencoded):**
```
username=admin&password=admin123
```

**Request Schema:**
- `username` (string, required) - Username
- `password` (string, required) - Password

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@microstack.com",
    "full_name": "Administrator",
    "created_at": "2024-01-15T09:00:00.123456",
    "is_active": true
  }
}
```

**Response Fields:**
- `access_token` (string) - JWT access token
- `token_type` (string) - Token type (always "bearer")
- `expires_in` (int) - Token expiration in seconds (default: 1800 = 30 minutes)
- `user` (object) - User information

**Response (401 Unauthorized):**
```json
{
  "detail": "Username ou senha incorretos"
}
```

**Response (403 Forbidden):**
```json
{
  "detail": "Usuário inativo"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"
```

**Notes:**
- Uses OAuth2 password flow (form-urlencoded)
- Returns JWT token valid for 30 minutes (configurable)
- Token includes username, user_id, and email in payload
- Failed login attempts return 401 without revealing if username or password was incorrect

---

### Login with Email

Login with email and password (alternative to username login).

**Endpoint:** `POST /login-email`

**Request Body:**
```json
{
  "email": "admin@microstack.com",
  "password": "admin123"
}
```

**Request Schema:**
- `email` (string, required) - Valid email address
- `password` (string, required) - Password

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@microstack.com",
    "full_name": "Administrator",
    "created_at": "2024-01-15T09:00:00.123456",
    "is_active": true
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "Email ou senha incorretos"
}
```

**Response (403 Forbidden):**
```json
{
  "detail": "Usuário inativo"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/login-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@microstack.com",
    "password": "admin123"
  }'
```

---

### Signup (Simplified Registration)

Simplified registration with email and password only. Creates username automatically from email.

**Endpoint:** `POST /signup`

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "securepass123",
  "newsletter": false
}
```

**Request Schema:**
- `email` (string, required) - Valid email address
- `password` (string, required) - Password (minimum 8 characters)
- `newsletter` (boolean, optional) - Subscribe to newsletter (default: false)

**Response (201 Created):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
    "id": 3,
    "username": "jane",
    "email": "jane@example.com",
    "full_name": null,
    "created_at": "2024-01-15T10:35:00.123456",
    "is_active": true
  }
}
```

**Response (400 Bad Request):**
```json
{
  "detail": "Este email já está cadastrado"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "securepass123",
    "newsletter": false
  }'
```

**Notes:**
- Username is automatically generated from email (part before @)
- If username exists, a number is appended (e.g., "jane", "jane1", "jane2")
- User is automatically logged in after registration
- Returns JWT token immediately
- User receives 30-day free trial
- Newsletter preference is saved

---

### Verify Token

Verify JWT token validity. Used by other microservices to validate tokens.

**Endpoint:** `POST /verify-token`

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Request Schema:**
- `token` (string, required) - JWT token to verify

**Response (200 OK - Valid Token):**
```json
{
  "valid": true,
  "username": "admin",
  "user_id": 1,
  "email": "admin@microstack.com",
  "message": "Token válido"
}
```

**Response (200 OK - Invalid Token):**
```json
{
  "valid": false,
  "username": null,
  "user_id": null,
  "email": null,
  "message": "Token inválido: Signature has expired"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/verify-token \
  -H "Content-Type: application/json" \
  -d '{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }'
```

**Notes:**
- This endpoint is primarily used for inter-service communication
- Always returns 200 OK, check `valid` field to determine token validity
- Checks token signature, expiration, and user status
- Used by other microservices to authenticate requests

---

### Get Current User

Get authenticated user information.

**Endpoint:** `GET /users/me`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "id": 1,
  "username": "admin",
  "email": "admin@microstack.com",
  "full_name": "Administrator",
  "created_at": "2024-01-15T09:00:00.123456",
  "is_active": true
}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "Token inválido: [error details]"
}
```

OR

```json
{
  "detail": "Usuário não encontrado"
}
```

**Response (403 Forbidden):**
```json
{
  "detail": "Usuário inativo"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8001/users/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Requires valid JWT token in Authorization header
- Token must be in format: `Bearer {token}`
- Returns user data without password

---

### List Users

List all users (requires authentication).

**Endpoint:** `GET /users`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "total": 5,
  "users": [
    {
      "id": 1,
      "username": "admin",
      "email": "admin@microstack.com",
      "full_name": "Administrator",
      "created_at": "2024-01-15T09:00:00.123456",
      "is_active": true
    },
    {
      "id": 2,
      "username": "johndoe",
      "email": "john@example.com",
      "full_name": "John Doe",
      "created_at": "2024-01-15T10:30:00.123456",
      "is_active": true
    }
  ]
}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "Token inválido: [error details]"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8001/users \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Requires authentication
- For development/demo purposes only
- Should be restricted or removed in production

---

### Admin List Users

Admin endpoint - list all users with complete information including plan details.

**Endpoint:** `GET /admin/users`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "total_users": 5,
  "statistics": {
    "free_trial": 3,
    "active_paid": 1,
    "inactive": 1
  },
  "users": [
    {
      "id": 1,
      "username": "admin",
      "email": "admin@microstack.com",
      "full_name": "Administrator",
      "created_at": "2024-01-15T09:00:00.123456",
      "is_active": true,
      "plan_type": "admin",
      "newsletter": false,
      "trial_end_date": null,
      "trial_days_remaining": null,
      "trial_status": "not_applicable"
    },
    {
      "id": 2,
      "username": "johndoe",
      "email": "john@example.com",
      "full_name": "John Doe",
      "created_at": "2024-01-15T10:30:00.123456",
      "is_active": true,
      "plan_type": "free_trial",
      "newsletter": false,
      "trial_end_date": "2024-02-14T10:30:00.123456",
      "trial_days_remaining": 25,
      "trial_status": "active"
    }
  ]
}
```

**Response Fields:**
- `total_users` (int) - Total number of registered users
- `statistics` (object) - User statistics
  - `free_trial` (int) - Users on free trial
  - `active_paid` (int) - Users with paid plans (pro, enterprise)
  - `inactive` (int) - Inactive users
- `users` (array) - Array of user objects with detailed information

**User Object:**
- `id` (int) - User ID
- `username` (string) - Username
- `email` (string) - Email address
- `full_name` (string|null) - Full name
- `created_at` (string) - ISO 8601 registration timestamp
- `is_active` (boolean) - Account active status
- `plan_type` (string) - Plan: "free_trial", "pro", "enterprise", "admin"
- `newsletter` (boolean) - Newsletter subscription status
- `trial_end_date` (string|null) - ISO 8601 trial expiration date
- `trial_days_remaining` (int|null) - Days remaining in trial
- `trial_status` (string) - Trial status: "active", "expired", "not_applicable"

**Response (403 Forbidden):**
```json
{
  "detail": "Acesso negado. Apenas administradores podem acessar este endpoint."
}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "Token inválido: [error details]"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:8001/admin/users \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Requires admin authentication (username must be "admin")
- Returns complete user information including plan and trial details
- Calculates trial days remaining dynamically
- Useful for admin dashboards and user management

---

### Forgot Password

Request password reset. In production, would send reset email.

**Endpoint:** `POST /forgot-password`

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Request Schema:**
- `email` (string, required) - User's email address

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Se este email estiver cadastrado, você receberá instruções para redefinir sua senha.",
  "reset_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8001/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

**Notes:**
- For security, always returns success message regardless of email existence
- In development, returns reset token in response
- In production, reset token should be sent via email and NOT returned in API response
- Reset token is valid for 1 hour
- Token includes `purpose: "password_reset"` claim

---

## Survey Service (Port 8002)

The survey service manages feedback surveys.

**Base URL**: `http://localhost:8002`

### Create Survey

Create a new feedback survey.

**Endpoint:** `POST /surveys`

**Request Body:**
```json
{
  "id": 1,
  "title": "Product Feedback Survey",
  "description": "Tell us what you think about our product"
}
```

**Request Schema:**
- `id` (int, required) - Survey ID (must be unique)
- `title` (string, required) - Survey title
- `description` (string, required) - Survey description

**Response (200 OK):**
```json
{
  "message": "Survey created",
  "survey": {
    "id": 1,
    "title": "Product Feedback Survey",
    "description": "Tell us what you think about our product"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "detail": "Survey ID already exists"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8002/surveys \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "title": "Product Feedback Survey",
    "description": "Tell us what you think about our product"
  }'
```

---

### List Surveys

Get all surveys.

**Endpoint:** `GET /surveys`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Product Feedback Survey",
    "description": "Tell us what you think about our product"
  },
  {
    "id": 2,
    "title": "Customer Satisfaction Survey",
    "description": "Rate your experience with our service"
  }
]
```

**cURL Example:**
```bash
curl http://localhost:8002/surveys
```

**Notes:**
- Returns an array of all surveys
- Returns empty array `[]` if no surveys exist
- Surveys are stored in-memory (data is lost on service restart)

---

### Health Check

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "survey-service"
}
```

**cURL Example:**
```bash
curl http://localhost:8002/health
```

---

## Response Service (Port 8003)

The response service manages survey responses.

**Base URL**: `http://localhost:8003`

### Submit Response

Submit a response to a survey.

**Endpoint:** `POST /responses`

**Request Body:**
```json
{
  "survey_id": 1,
  "user": "john@example.com",
  "answer": "Great product! I love the ease of use."
}
```

**Request Schema:**
- `survey_id` (int, required) - ID of the survey being responded to
- `user` (string, required) - User identifier (email or username)
- `answer` (string, required) - Response text

**Response (200 OK):**
```json
{
  "message": "Response recorded",
  "response": {
    "survey_id": 1,
    "user": "john@example.com",
    "answer": "Great product! I love the ease of use."
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:8003/responses \
  -H "Content-Type: application/json" \
  -d '{
    "survey_id": 1,
    "user": "john@example.com",
    "answer": "Great product! I love the ease of use."
  }'
```

---

### Get Survey Responses

Get all responses for a specific survey.

**Endpoint:** `GET /responses/{survey_id}`

**Path Parameters:**
- `survey_id` (int, required) - Survey ID

**Response (200 OK):**
```json
[
  {
    "survey_id": 1,
    "user": "john@example.com",
    "answer": "Great product! I love the ease of use."
  },
  {
    "survey_id": 1,
    "user": "jane@example.com",
    "answer": "Very satisfied with the service."
  }
]
```

**Response (404 Not Found):**
```json
{
  "detail": "No responses found for this survey"
}
```

**cURL Example:**
```bash
curl http://localhost:8003/responses/1
```

**Notes:**
- Returns all responses for the specified survey
- Returns 404 if no responses exist for the survey
- Responses are stored in-memory (data is lost on service restart)

---

### Health Check

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "response-service"
}
```

**cURL Example:**
```bash
curl http://localhost:8003/health
```

---

## Error Codes

Standard HTTP status codes used across all services:

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data or parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error occurred |

### Common Error Response Format

All services return errors in a consistent format:

```json
{
  "detail": "Error message describing what went wrong"
}
```

OR for API endpoints:

```json
{
  "success": false,
  "error": "Error message details",
  "message": "User-friendly error message"
}
```

---

## Authentication

### JWT Authentication

The Auth Service uses JWT (JSON Web Tokens) for authentication.

**Token Format:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Token Payload:**
```json
{
  "sub": "username",
  "user_id": 1,
  "email": "user@example.com",
  "exp": 1705324800,
  "iat": 1705323000,
  "iss": "microstack-auth-service"
}
```

**Payload Fields:**
- `sub` (string) - Subject: username
- `user_id` (int) - User ID
- `email` (string) - User email
- `exp` (int) - Expiration timestamp (Unix epoch)
- `iat` (int) - Issued at timestamp (Unix epoch)
- `iss` (string) - Issuer: "microstack-auth-service"

**Token Expiration:**
- Default: 30 minutes (1800 seconds)
- Configurable via `ACCESS_TOKEN_EXPIRE_MINUTES` environment variable

**Using JWT Tokens:**

1. **Login** to get token:
```bash
curl -X POST http://localhost:8001/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"
```

2. **Use token** in subsequent requests:
```bash
curl -X GET http://localhost:8001/users/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

3. **Verify token** (for inter-service communication):
```bash
curl -X POST http://localhost:8001/verify-token \
  -H "Content-Type: application/json" \
  -d '{"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
```

### Protected Endpoints

The following endpoints require authentication:

**Auth Service:**
- `GET /users/me` - Requires valid JWT
- `GET /users` - Requires valid JWT
- `GET /admin/users` - Requires valid JWT + admin role

**Frontend Service:**
- Admin endpoints (`/api/admin/*`) should be protected in production

### Test Credentials

Default test user created on Auth Service startup:

```
Username: admin
Password: admin123
Email: admin@microstack.com
Role: admin
```

---

## Rate Limiting

Rate limiting is configured but exact limits depend on deployment configuration.

**Typical Limits:**
- API endpoints: 100 requests per minute per IP
- Auth endpoints: 10 login attempts per minute per IP
- Admin endpoints: 50 requests per minute per authenticated user

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705324800
```

---

## CORS

All services are configured with CORS enabled:

**Allowed Origins:**
- Development: `*` (all origins)
- Production: Specific frontend domains should be configured

**Allowed Methods:**
- GET, POST, PUT, DELETE, OPTIONS

**Allowed Headers:**
- Content-Type, Authorization, X-Requested-With

---

## Pagination

Endpoints that return lists support pagination:

**Query Parameters:**
- `limit` (int) - Number of items per page (default varies by endpoint)
- `offset` (int) - Number of items to skip (default: 0)

**Example:**
```bash
# Get items 26-50
curl "http://localhost:8000/api/admin/emails?limit=25&offset=25"
```

**Response includes:**
- `total` (int) - Total number of items available
- Data array with requested page of results

---

## Date/Time Formats

All timestamps use **ISO 8601 format**:

```
2024-01-15T10:30:00.123456
```

**Timezone:**
- All timestamps are in UTC
- Format: `YYYY-MM-DDTHH:MM:SS.ffffff`

---

## Testing Endpoints

All services can be tested using the OpenAPI/Swagger documentation:

- Frontend: http://localhost:8000/docs
- Auth: http://localhost:8001/docs
- Survey: http://localhost:8002/docs
- Response: http://localhost:8003/docs

---

## Support

For API support and bug reports, please contact the development team or file an issue in the project repository.

**Health Check URLs:**
- Frontend: http://localhost:8000/health
- Auth: http://localhost:8001/health
- Survey: http://localhost:8002/health
- Response: http://localhost:8003/health

---

**Last Updated:** 2024-01-15
**API Version:** 2.0.0
