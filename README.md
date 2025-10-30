# 🚀 MicroStack - Modern SaaS Platform

<div align="center">

![MicroStack Banner](https://via.placeholder.com/800x200/4A90E2/FFFFFF?text=MicroStack+SaaS+Platform)

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/nataliabarros1994/microstack/graphs/commit-activity)

**A modern, scalable, and feature-rich SaaS platform built with microservices architecture**

[🌐 Live Demo](https://microstack-demo.com) | [📖 Documentation](./docs) | [🐛 Report Bug](https://github.com/nataliabarros1994/microstack/issues) | [✨ Request Feature](https://github.com/nataliabarros1994/microstack/issues)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Installation & Setup](#-installation--setup)
- [Usage](#-usage)
- [API Endpoints](#-api-endpoints)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🌟 Overview

**MicroStack** is a production-ready SaaS platform that demonstrates modern software engineering best practices. Built with a microservices architecture, it offers a complete solution for subscription-based businesses with integrated payment processing, automated email notifications, and real-time analytics.

### Why MicroStack?

- 🏗️ **Microservices Architecture** - Scalable and maintainable service-based design
- 🔐 **Enterprise Security** - JWT authentication, password hashing, CORS protection
- 💳 **Multi-Payment Support** - Credit, Debit, PayPal, and Payoneer integration
- 📧 **Automated Notifications** - Email confirmations for registrations and purchases
- 📊 **Real-Time Analytics** - Admin dashboard with interactive charts and metrics
- 🎨 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- ⚡ **High Performance** - Async processing with Celery and Redis
- 🐳 **Docker Ready** - Containerized deployment for easy scaling

Perfect for **startups**, **SaaS businesses**, or as a **portfolio project** showcasing full-stack development expertise.

---

## ✨ Features

### 🎯 Core Features

#### 💰 Smart Pricing Plans
- **Bootstrap Plan** - $49/month
  - Perfect for startups and small teams
  - 10 surveys, 1,000 responses/month
  - Basic analytics and email support

- **Startup Plan** - $99/month
  - Ideal for growing businesses
  - 50 surveys, 10,000 responses/month
  - Advanced analytics and priority support

- **Corporate Plan** - $249/month
  - Enterprise-grade solution
  - Unlimited surveys and responses
  - 24/7 support, white-label, API access

#### 💳 Secure Payment System
- ✅ Multiple payment methods (Credit Card, Debit Card, PayPal, Payoneer)
- ✅ Real-time card validation using Luhn algorithm
- ✅ Secure transaction ID generation
- ✅ Payment history and receipts
- ✅ PCI-compliant payment processing

#### 📧 Automated Email Notifications
- ✅ Welcome emails on registration
- ✅ Payment confirmation emails
- ✅ Customizable email templates
- ✅ Asynchronous email processing (Celery)
- ✅ Email delivery tracking and retry mechanism

#### 📊 Admin Dashboard & Analytics
- ✅ Real-time statistics and KPIs
- ✅ Interactive charts (Chart.js)
- ✅ Email delivery metrics
- ✅ Revenue tracking and payment analytics
- ✅ User management and activity logs
- ✅ Exportable reports

#### 🔒 Security & Authentication
- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Secure session management

#### 📱 Responsive & Cross-Platform
- ✅ Mobile-first design
- ✅ Works on all devices (iOS, Android, Windows, Mac, Linux)
- ✅ Browser compatibility (Chrome, Firefox, Safari, Edge)
- ✅ Touch-optimized interface

#### 🎨 User Experience
- ✅ Real-time form validation
- ✅ Success/error toast notifications
- ✅ Loading states and skeleton screens
- ✅ Intuitive navigation
- ✅ Accessibility compliant (WCAG 2.1)

#### 🔧 Developer Features
- ✅ RESTful API with OpenAPI/Swagger documentation
- ✅ Comprehensive test coverage
- ✅ CI/CD pipeline ready
- ✅ Environment-based configuration
- ✅ Database migrations (Alembic)
- ✅ Logging and monitoring

---

## 🛠️ Tech Stack

### Backend
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Celery](https://img.shields.io/badge/Celery-37814A?style=for-the-badge&logo=celery&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)

- **Python 3.9+** - Core programming language
- **FastAPI** - Modern async web framework
- **Uvicorn** - ASGI web server
- **SQLAlchemy** - SQL toolkit and ORM
- **Celery** - Distributed task queue
- **Redis** - In-memory data store and message broker
- **PostgreSQL** - Production database
- **SQLite** - Development database
- **Pydantic** - Data validation
- **python-jose** - JWT token handling
- **passlib** - Password hashing

### Frontend
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white)

- **Jinja2** - Server-side templating
- **Bootstrap 5** - CSS framework
- **Chart.js** - Data visualization
- **JavaScript ES6+** - Client-side logic
- **AJAX** - Asynchronous requests

### DevOps & Tools
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)

- **Docker & Docker Compose** - Containerization
- **Nginx** - Reverse proxy and load balancer
- **Make** - Build automation
- **Supervisor** - Process management
- **GitHub Actions** - CI/CD (optional)
- **Let's Encrypt** - SSL certificates

### Testing & Quality
- **pytest** - Testing framework
- **pytest-cov** - Code coverage
- **Black** - Code formatting
- **Flake8** - Linting
- **mypy** - Type checking

---

## 🏗️ Architecture

MicroStack follows a **microservices architecture** pattern for scalability and maintainability.

```
┌─────────────────────────────────────────────────────────────────┐
│                     USERS / CLIENTS                             │
│              (Web Browsers, Mobile Apps)                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTPS
                         │
                         ▼
         ┌───────────────────────────────────────┐
         │      NGINX Reverse Proxy              │
         │   - SSL Termination                   │
         │   - Load Balancing                    │
         └────────────┬──────────────────────────┘
                      │
          ┌───────────┼───────────┐
          │           │           │
          ▼           ▼           ▼
┌──────────────┐ ┌──────────┐ ┌──────────┐
│  Frontend    │ │   Auth   │ │  Survey  │
│  Service     │ │  Service │ │  Service │
│  Port 8000   │ │  8001    │ │  8002    │
└──────┬───────┘ └────┬─────┘ └──────────┘
       │              │
       │              ▼
       │      ┌─────────────┐
       │      │  Response   │
       │      │  Service    │
       │      │  Port 8003  │
       │      └─────────────┘
       │
       ▼
┌─────────────────────┐
│  Email Service      │
│  - SMTP Gateway     │
│  - Celery Workers   │
└─────────┬───────────┘
          │
          ▼
   ┌──────────────┐       ┌──────────────┐
   │    Redis     │       │  PostgreSQL  │
   │  Port 6379   │       │  Port 5432   │
   │  (Broker)    │       │  (Database)  │
   └──────────────┘       └──────────────┘
```

### Services Overview

| Service | Port | Purpose | Technology |
|---------|------|---------|------------|
| **Frontend** | 8000 | Web UI, Admin Dashboard | FastAPI, Jinja2 |
| **Auth** | 8001 | Authentication, JWT | FastAPI, JWT |
| **Survey** | 8002 | Survey Management | FastAPI |
| **Response** | 8003 | Survey Responses | FastAPI |
| **Email** | - | Email Notifications | Celery, SMTP |

📚 **For detailed architecture documentation, see [ARCHITECTURE.md](./docs/ARCHITECTURE.md)**

---

## 🚀 Installation & Setup

### Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.9+** - [Download](https://www.python.org/downloads/)
- **Redis 6.0+** - [Download](https://redis.io/download)
- **Git** - [Download](https://git-scm.com/downloads)
- **Make** (optional) - Usually pre-installed on Linux/macOS

### Quick Start (5 minutes)

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/nataliabarros1994/microstack.git
cd microstack
```

#### 2️⃣ Create Virtual Environment

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On Linux/macOS:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

#### 3️⃣ Install Dependencies

```bash
# Install Python packages
pip install --upgrade pip
pip install -r requirements-auth.txt

# Install additional dependencies for email service
pip install celery redis jinja2 aiofiles
```

#### 4️⃣ Start Redis Server

```bash
# On Ubuntu/Debian:
sudo systemctl start redis

# On macOS:
brew services start redis

# Verify Redis is running:
redis-cli ping  # Should return: PONG
```

#### 5️⃣ Configure Environment Variables

Create `.env` file in the root directory:

```env
# Auth Service
JWT_SECRET=your-secret-key-change-in-production-min-32-chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Email Service (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=your-email@gmail.com
SENDER_NAME=MicroStack

# Database
DATABASE_URL=sqlite:///./email_logs.db

# Redis
REDIS_URL=redis://localhost:6379/0
```

💡 **Tip:** For Gmail, you need to create an [App Password](https://myaccount.google.com/apppasswords)

#### 6️⃣ Start Services

**Using Make (Recommended):**

```bash
# Install dependencies and start all services
make start
```

**Manual Start:**

```bash
# Terminal 1: Start Frontend Service
cd services/frontend
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000

# Terminal 2: Start Auth Service
cd services/auth-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8001

# Terminal 3: Start Survey Service
cd services/survey-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8002

# Terminal 4: Start Response Service
cd services/response-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8003

# Terminal 5: Start Celery Worker
cd services/email-service
../../venv/bin/celery -A email_tasks worker --loglevel=info
```

#### 7️⃣ Access the Platform

Open your browser and navigate to:

- **Frontend**: http://localhost:8000
- **Admin Dashboard**: http://localhost:8000/admin/stats
- **API Documentation**: http://localhost:8001/docs

🎉 **You're all set!** The platform is now running locally.

### 🐳 Docker Deployment (Alternative)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

📚 **For detailed deployment instructions, see [DEPLOYMENT-GUIDE.md](./docs/DEPLOYMENT-GUIDE.md)**

---

## 📖 Usage

### For End Users

#### 1. Registration & Login

1. Navigate to http://localhost:8000/signup
2. Enter your email and password
3. Receive welcome email confirmation
4. Login at http://localhost:8000/signin

#### 2. Select a Plan

1. Visit http://localhost:8000/pricing
2. Choose a plan (Bootstrap, Startup, or Corporate)
3. Click "Get Started"

#### 3. Complete Payment

1. Fill in payment details
2. Card validation happens in real-time
3. Submit payment
4. Receive instant confirmation email

#### 4. Access Dashboard

- View your surveys at http://localhost:8000/dashboard
- Create and manage feedback forms
- View response analytics

### For Administrators

#### Admin Dashboard

Access the admin dashboard at http://localhost:8000/admin/stats

**Features:**
- 📊 Real-time statistics (emails sent, revenue, signups)
- 📈 Interactive charts (Chart.js)
- 📧 Email delivery logs
- 💳 Payment transaction history
- 🔄 Resend failed emails
- 📥 Export reports

**Default Admin Credentials:**
```
Username: admin
Password: admin123
```

⚠️ **Important:** Change default credentials in production!

### Using the API

#### Authentication

```bash
# Login and get JWT token
curl -X POST http://localhost:8001/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"

# Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

#### Create Survey

```bash
curl -X POST http://localhost:8002/surveys \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "title": "Customer Satisfaction Survey",
    "description": "Help us improve our service"
  }'
```

#### Submit Response

```bash
curl -X POST http://localhost:8003/responses \
  -H "Content-Type: application/json" \
  -d '{
    "survey_id": 1,
    "user": "john@example.com",
    "answer": "Great service!"
  }'
```

📚 **For complete API documentation, see [API-REFERENCE.md](./docs/API-REFERENCE.md)**

---

## 🔗 API Endpoints

### Frontend Service (Port 8000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Landing page |
| GET | `/pricing` | Pricing plans |
| GET | `/signup` | Registration page |
| GET | `/signin` | Login page |
| GET | `/admin/stats` | Admin dashboard |
| POST | `/api/payment/complete` | Process payment |
| POST | `/api/registration/complete` | Complete registration |
| GET | `/api/admin/stats/summary` | Get statistics |

### Auth Service (Port 8001)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | User login | No |
| POST | `/signup` | Simplified registration | No |
| POST | `/verify-token` | Verify JWT token | No |
| GET | `/users/me` | Get current user | Yes |
| GET | `/admin/users` | List all users | Yes (Admin) |

### Survey Service (Port 8002)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/surveys` | Create survey | No |
| GET | `/surveys` | List surveys | No |
| GET | `/health` | Health check | No |

### Response Service (Port 8003)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/responses` | Submit response | No |
| GET | `/responses/{survey_id}` | Get responses | No |
| GET | `/health` | Health check | No |

**Authentication:**
All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

📚 **For detailed API documentation with examples, see [API-REFERENCE.md](./docs/API-REFERENCE.md)**

---

## 📸 Screenshots

### Landing Page
![Landing Page](https://via.placeholder.com/800x450/4A90E2/FFFFFF?text=Landing+Page)

### Pricing Plans
![Pricing](https://via.placeholder.com/800x450/2ECC71/FFFFFF?text=Pricing+Plans)

### Admin Dashboard
![Admin Dashboard](https://via.placeholder.com/800x450/E74C3C/FFFFFF?text=Admin+Dashboard)

### Payment Form
![Payment](https://via.placeholder.com/800x450/9B59B6/FFFFFF?text=Payment+Form)

---

## 🧪 Testing

### Run Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=services --cov-report=html

# Run specific test file
pytest tests/test_auth.py

# View coverage report
open htmlcov/index.html
```

### Seed Demo Data

```bash
# Populate database with demo data
python3 scripts/seed_demo_data.py
```

This creates:
- 150 email logs (registration + payment)
- 75 payment transactions
- 30 days of historical data

---

## 🤝 Contributing

Contributions are what make the open-source community an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

### How to Contribute

1. **Fork the Project**
   ```bash
   git clone https://github.com/nataliabarros1994/microstack.git
   ```

2. **Create your Feature Branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```

3. **Commit your Changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```

4. **Push to the Branch**
   ```bash
   git push origin feature/AmazingFeature
   ```

5. **Open a Pull Request**

### Contribution Guidelines

- Write clear commit messages
- Add tests for new features
- Update documentation as needed
- Follow existing code style (PEP 8 for Python)
- Test your changes locally before submitting

### Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to nataliabarros1994@gmail.com.

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 Natalia Barros

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📞 Contact

**Natalia Barros** - Full Stack Developer

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/nataliabarros1994)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/nataliabarros)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:nataliabarros1994@gmail.com)

### 💼 Open to Opportunities

I'm actively seeking opportunities as a **Full Stack Developer**, **Backend Engineer**, or **Software Architect**.

**Skills:**
- Backend: Python, FastAPI, Django, Node.js
- Frontend: React, Vue.js, JavaScript, HTML/CSS
- Databases: PostgreSQL, MySQL, MongoDB, Redis
- DevOps: Docker, Kubernetes, CI/CD, AWS, Azure
- Architecture: Microservices, REST APIs, System Design

📧 **Email:** nataliabarros1994@gmail.com
💼 **Portfolio:** [Your Portfolio Website](https://yourportfolio.com)
📄 **Resume:** [Download PDF](https://yourportfolio.com/resume.pdf)

---

## 🙏 Acknowledgments

- [FastAPI](https://fastapi.tiangolo.com/) - Amazing web framework
- [Bootstrap](https://getbootstrap.com/) - UI components
- [Chart.js](https://www.chartjs.org/) - Data visualization
- [Redis](https://redis.io/) - Caching and message broker
- [Celery](https://docs.celeryproject.org/) - Distributed task queue

---

## 📚 Documentation

- [📖 Project Documentation](./docs/PROJECT-DOCUMENTATION.md)
- [🔗 API Reference](./docs/API-REFERENCE.md)
- [🚀 Deployment Guide](./docs/DEPLOYMENT-GUIDE.md)
- [🏗️ Architecture](./docs/ARCHITECTURE.md)

---

## 🌟 Show Your Support

If you found this project helpful, please give it a ⭐️ on GitHub!

---

<div align="center">

**Made with ❤️ by [Natalia Barros](https://github.com/nataliabarros1994)**

⭐ **Star this repo if you find it useful!** ⭐

**MicroStack** - Building scalable SaaS solutions, one microservice at a time.

</div>
