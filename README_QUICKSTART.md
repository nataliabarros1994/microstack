# MicroStack - SaberFeedback-Style Application

Welcome to **MicroStack** - a modern, microservices-based feedback platform similar to SaberFeedback.com!

## 🚀 Quick Start

### Start All Services

Simply run:

```bash
./run-all.sh
```

This will start all services and display their health status. Once you see "All Services Started!", open your browser to:

**🌐 http://localhost:8000**

### Stop All Services

Press `Ctrl+C` in the terminal where run-all.sh is running, or manually kill processes on ports 8000-8003.

## 📍 Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:8000 | Main web interface |
| **Auth Service** | http://localhost:8001 | JWT authentication API |
| **Survey Service** | http://localhost:8002 | Survey management API |
| **Response Service** | http://localhost:8003 | Response collection API |

## 🎯 Key Features

### Modern SaaS Interface
- Clean, professional design inspired by SaberFeedback.com
- Responsive layout (mobile, tablet, desktop)
- Purple gradient theme with smooth animations
- Bootstrap 5 + Font Awesome icons
- **Support Button** - Fixed floating button on every page that opens a modal with:
  - Link to Help Center
  - Email support (mailto link)
  - Feedback widget reference
  - Support hours (Mon-Fri 9am-6pm Barcelona, GMT+1)

### Complete Authentication Flow
- **Sign Up** - Create account with email + password (min 8 chars)
- **Sign In** - Login with email/password
- **Forgot Password** - Password reset functionality
- **JWT Tokens** - Secure authentication with Bearer tokens
- **Auto-login** - After successful signup

### User Dashboard
- **Real-time Stats** - Total surveys, responses, active forms
- **Quick Actions** - Create survey, view responses, settings
- **Recent Surveys** - List of your latest feedback forms
- **Integration** - Connected to all microservices

### Admin Panel
- **User Management** - View all registered users in a comprehensive table
- **Statistics Dashboard** - Total users, free trial users, active paid users, inactive users
- **Plan Tracking** - See which users are on free trial, pro, enterprise, or admin plans
- **Trial Status** - Monitor trial expiration dates and days remaining
- **Newsletter Tracking** - See which users subscribed to newsletter
- **User Search** - Filter users by username, email, or plan type
- **Access Control** - Only accessible to admin users (username: admin)
- **Admin API Endpoint** - GET /admin/users (requires admin authentication)

### Health Monitoring
All services expose `/health` endpoints:
- Returns `{"status": "healthy"}` when running
- Used by run-all.sh for service verification

## 🧭 Navigation Guide

### Homepage Features
- Hero section with CTA buttons
- Feature highlights
- Pricing comparison
- Testimonials
- Contact form

### User Journey

**1. Sign Up**
- Visit: http://localhost:8000/free-trial
- Enter email and password (8+ characters)
- Agree to terms & conditions
- Click "Start Free Trial"
- Automatically logged in → Redirected to dashboard

**2. Sign In**
- Visit: http://localhost:8000/signin
- Enter credentials
- Click "Sign In"
- Redirected to dashboard

**3. Dashboard**
- View statistics
- Create new surveys
- View responses
- Manage account

## 🔐 Test Credentials

**Default Admin Account:**
- Username: `admin`
- Password: `admin123`

**Or create your own account:**
- Email: `your@email.com`
- Password: Any 8+ character password

## 📱 Available Pages

| Page | URL | Description |
|------|-----|-------------|
| Homepage | `/` | Landing page with features |
| Sign Up | `/free-trial` | 30-day free trial registration |
| Sign In | `/signin` | Login page |
| Forgot Password | `/forgot-password` | Password reset |
| Dashboard | `/dashboard` | User dashboard (requires auth) |
| Admin Panel | `/admin` | Admin dashboard (admin only) |
| Pricing | `/pricing` | Pricing plans |
| Support | `/support` | Help & documentation |
| Product Overview | `/product/overview` | Product features |

## 🛠️ Technical Stack

### Frontend (Port 8000)
- **Framework:** FastAPI + Jinja2 Templates
- **Styling:** Bootstrap 5, Custom CSS
- **Icons:** Font Awesome 6
- **JavaScript:** Vanilla JS (ES6+)

### Auth Service (Port 8001)
- **Framework:** FastAPI
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcrypt
- **Storage:** In-memory (upgradeable to PostgreSQL)

### Survey Service (Port 8002)
- **Framework:** FastAPI
- **Features:** Create, list surveys
- **Storage:** In-memory

### Response Service (Port 8003)
- **Framework:** FastAPI
- **Features:** Submit, retrieve feedback
- **Storage:** In-memory

## 🔄 Authentication Flow

```
User → Sign Up Form → Auth Service (/signup)
  ↓
JWT Token Generated
  ↓
Token Stored in localStorage
  ↓
Redirect to Dashboard
  ↓
Dashboard Loads User Data
```

## 🧪 Testing

### Test Signup
```bash
curl -X POST http://localhost:8001/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "newsletter": true}'
```

### Test Login
```bash
curl -X POST http://localhost:8001/login-email \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Test Health Checks
```bash
curl http://localhost:8000/health  # Frontend
curl http://localhost:8001/health  # Auth
curl http://localhost:8002/health  # Survey
curl http://localhost:8003/health  # Response
```

## 📊 API Documentation

Each service provides interactive API documentation:

- **Auth API:** http://localhost:8001/docs
- **Survey API:** http://localhost:8002/docs
- **Response API:** http://localhost:8003/docs

## 🎨 Design Features

### Colors
- Primary: `#667eea` (Purple)
- Success: `#10b981` (Green)
- Warning: `#f59e0b` (Orange)
- Danger: `#ef4444` (Red)

### Typography
- Headings: Bold, 2-3rem
- Body: 1rem, line-height 1.6
- Buttons: 600 weight

### Animations
- Hover effects on cards
- Loading spinners
- Smooth transitions (0.3s ease)

## 🔧 Troubleshooting

### Port Already in Use
If you see "port already in use" errors:
```bash
# Kill processes on ports
lsof -ti:8000 | xargs kill -9
lsof -ti:8001 | xargs kill -9
lsof -ti:8002 | xargs kill -9
lsof -ti:8003 | xargs kill -9
```

### Service Won't Start
Check logs in the `logs/` directory:
```bash
tail -f logs/frontend.log
tail -f logs/auth.log
tail -f logs/survey.log
tail -f logs/response.log
```

### Virtual Environment Issues
```bash
# Recreate virtual environment
rm -rf venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## 📝 Next Steps

### Production Deployment
1. Replace in-memory storage with PostgreSQL
2. Add Redis for caching
3. Implement email service for password resets
4. Add Docker containerization
5. Set up CI/CD pipeline
6. Configure HTTPS/SSL
7. Add monitoring (Prometheus, Grafana)

### Feature Enhancements
1. Survey builder with drag-and-drop
2. Advanced analytics dashboard
3. Team collaboration features
4. API webhooks
5. Third-party integrations
6. Mobile app
7. Export data to CSV/PDF

## 🤝 Support

For issues or questions:
- Check logs in `logs/` directory
- Review API docs at `/docs` endpoints
- Test individual services using curl

## 📄 License

Copyright © 2025 MicroStack. All rights reserved.

---

**Enjoy your microservices-based feedback platform!** 🎉
