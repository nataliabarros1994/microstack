# MicroStack Deployment Guide

Complete guide for deploying the MicroStack SaaS platform locally and in production.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Environment Configuration](#environment-configuration)
4. [Running Services](#running-services)
5. [Email Service Setup](#email-service-setup)
6. [Database Setup](#database-setup)
7. [Production Deployment](#production-deployment)
8. [Docker Deployment](#docker-deployment)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements

**Minimum:**
- **OS**: Linux, macOS, or Windows (with WSL2)
- **CPU**: 2 cores
- **RAM**: 4 GB
- **Disk**: 2 GB free space

**Recommended:**
- **CPU**: 4+ cores
- **RAM**: 8+ GB
- **Disk**: 10+ GB free space

### Software Requirements

| Software | Minimum Version | Installation |
|----------|----------------|--------------|
| **Python** | 3.9+ | https://www.python.org/downloads/ |
| **pip** | 21.0+ | Included with Python |
| **Redis** | 6.0+ | https://redis.io/download |
| **Git** | 2.30+ | https://git-scm.com/downloads |
| **Make** | 4.0+ | Usually pre-installed on Linux/macOS |
| **curl** | 7.0+ | For API testing |

### Optional Tools

- **PostgreSQL** (for production) - https://www.postgresql.org/download/
- **Docker** & **Docker Compose** (for containerized deployment) - https://docs.docker.com/get-docker/
- **nginx** (for reverse proxy in production) - https://nginx.org/en/download.html

---

## Local Development Setup

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/your-org/microstack.git
cd microstack
```

If you already have the code, navigate to the project directory:

```bash
cd /path/to/MicroStack
```

### Step 2: Create Python Virtual Environment

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment

# On Linux/macOS:
source venv/bin/activate

# On Windows (PowerShell):
venv\Scripts\Activate.ps1

# On Windows (CMD):
venv\Scripts\activate.bat
```

You should see `(venv)` in your terminal prompt indicating the virtual environment is active.

### Step 3: Install Python Dependencies

Install all required Python packages for the services:

```bash
# Install dependencies using pip
pip install --upgrade pip
pip install -r requirements-auth.txt
```

**Dependencies installed:**
- `fastapi==0.104.1` - Modern async web framework
- `uvicorn==0.24.0` - ASGI server
- `python-jose[cryptography]==3.3.0` - JWT token handling
- `passlib[bcrypt]==1.7.4` - Password hashing
- `python-multipart==0.0.6` - Form data parsing
- `sqlalchemy==2.0.23` - Database ORM
- `psycopg2-binary==2.9.9` - PostgreSQL adapter
- `pydantic==2.5.0` - Data validation
- `alembic==1.12.1` - Database migrations

**For Frontend Service** (additional dependencies):
```bash
pip install celery redis jinja2 aiofiles
```

### Step 4: Install Redis (Required for Email Service)

Redis is used as a message broker for Celery task queue.

**On Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

**On macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**On Windows:**
Download Redis from https://github.com/microsoftarchive/redis/releases and install.

**Verify Redis is running:**
```bash
redis-cli ping
# Should return: PONG
```

### Step 5: Create Required Directories

```bash
# Create logs directory
mkdir -p logs

# Create database directory (if using SQLite)
mkdir -p services/email-service
```

### Step 6: Verify Installation

Check that all dependencies are installed:

```bash
# Check Python version
python3 --version  # Should be 3.9 or higher

# Check pip packages
pip list | grep fastapi
pip list | grep uvicorn
pip list | grep sqlalchemy

# Check Redis
redis-cli ping  # Should return PONG
```

---

## Environment Configuration

### Development Environment (.env)

MicroStack uses environment variables for configuration. For local development, default values are used.

**Default Configuration:**
```bash
# Auth Service
JWT_SECRET=dev-secret-key-change-in-production-microstack-2024
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
PORT=8001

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

### Creating Environment Files

**For Auth Service:**

Create `/services/auth-service/.env`:

```bash
JWT_SECRET=your-secret-key-min-32-characters-long
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
PORT=8001
```

**For Email Service:**

Create `/services/email-service/.env`:

```bash
# SMTP Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-gmail-app-password
SENDER_EMAIL=your-email@gmail.com
SENDER_NAME=MicroStack Platform

# Database
DATABASE_URL=sqlite:///./email_logs.db

# Redis
REDIS_URL=redis://localhost:6379/0
```

### Gmail SMTP Setup

To use Gmail for sending emails:

1. **Enable 2-Factor Authentication** on your Google account
2. **Generate App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and your device
   - Copy the 16-character password
3. **Update .env file** with the app password (no spaces)

```bash
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=abcd efgh ijkl mnop  # 16-character app password
```

### Production Environment

For production deployment, create `.env.production`:

```bash
# Auth Service
AUTH_SERVICE_URL=https://your-domain.com
JWT_SECRET=GENERATE-A-STRONG-SECRET-KEY-HERE
JWT_ALGORITHM=HS256
JWT_ISSUER=microstack-auth
JWT_AUDIENCE=web,mobile
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database (PostgreSQL)
DATABASE_URL=postgresql+asyncpg://user:password@host:port/microstack_db

# Redis
REDIS_URL=redis://user:password@host:port

# CORS
CORS_ORIGINS=https://your-frontend.com,https://www.your-domain.com

# Email (Production SMTP)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=your-sendgrid-api-key
SENDER_EMAIL=noreply@your-domain.com
SENDER_NAME=MicroStack
```

**Important:** Never commit `.env` files with real credentials to version control!

---

## Running Services

### Using Make (Recommended)

The project includes a Makefile for easy service management.

#### Install Dependencies
```bash
make install
```

#### Start All Services (Background Mode)
```bash
make start
```

This will:
- Install dependencies if needed
- Create logs directory
- Clean any processes on ports 8000, 8001, 8002, 8003
- Start all services in background
- Check health status
- Display service URLs

#### Development Mode (with Auto-Reload)
```bash
make dev
```

Development mode features:
- Automatic code reloading on file changes
- More verbose logging
- Services run in foreground

#### Stop All Services
```bash
make stop
```

#### Restart Services
```bash
make restart
```

#### Check Service Status
```bash
make status
```

Output example:
```
======================================================================
  📊 STATUS DOS SERVIÇOS
======================================================================

Auth Service (porta 8001):
  ✅ Running (PID: 12345)

Survey Service (porta 8002):
  ✅ Running (PID: 12346)

Response Service (porta 8003):
  ✅ Running (PID: 12347)
```

#### Check Service Health
```bash
make health
```

#### View Logs
```bash
# View all logs (follows in real-time)
make logs

# View specific service logs
make logs-auth
make logs-survey
make logs-response
```

#### Clean Temporary Files
```bash
# Clean logs and PID files
make clean

# Clean everything and stop services
make clean-all
```

### Manual Service Start (Without Make)

If you don't have `make` installed, start services manually:

#### Start Frontend Service (Port 8000)
```bash
cd services/frontend
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```

#### Start Auth Service (Port 8001)
```bash
cd services/auth-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8001
```

#### Start Survey Service (Port 8002)
```bash
cd services/survey-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8002
```

#### Start Response Service (Port 8003)
```bash
cd services/response-service
../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8003
```

### Service URLs

After starting services, access them at:

| Service | URL | Swagger Docs |
|---------|-----|--------------|
| **Frontend** | http://localhost:8000 | http://localhost:8000/docs |
| **Auth** | http://localhost:8001 | http://localhost:8001/docs |
| **Survey** | http://localhost:8002 | http://localhost:8002/docs |
| **Response** | http://localhost:8003 | http://localhost:8003/docs |

**Admin Dashboard:** http://localhost:8000/admin/stats

### Verify Services are Running

```bash
# Check health endpoints
curl http://localhost:8000/health  # Frontend
curl http://localhost:8001/health  # Auth
curl http://localhost:8002/health  # Survey
curl http://localhost:8003/health  # Response
```

Expected response:
```json
{
  "status": "healthy",
  "service": "auth-service",
  "port": 8001
}
```

---

## Email Service Setup

The email service uses **Celery** for asynchronous task processing and **Redis** as the message broker.

### Start Celery Worker

In a new terminal window:

```bash
cd services/email-service
../../venv/bin/celery -A email_tasks worker --loglevel=info
```

You should see output like:
```
-------------- celery@hostname v5.3.4 (emerald-rush)
--- ***** -----
-- ******* ---- Linux-6.8.0-85-generic-x86_64-with-glibc2.39
- *** --- * ---
- ** ---------- [config]
- ** ---------- .> app:         __main__:0x7f...
- ** ---------- .> transport:   redis://localhost:6379/0
- ** ---------- .> results:     disabled://
- *** --- * --- .> concurrency: 8 (prefork)
-- ******* ---- .> task events: OFF
--- ***** -----
-------------- [queues]
.> celery           exchange=celery(direct) key=celery

[tasks]
  . send_payment_confirmation_email_task
  . send_registration_email_task

[2024-01-15 10:30:00,000: INFO/MainProcess] Connected to redis://localhost:6379/0
[2024-01-15 10:30:00,000: INFO/MainProcess] mingle: searching for neighbors
[2024-01-15 10:30:01,000: INFO/MainProcess] mingle: all alone
[2024-01-15 10:30:01,000: INFO/MainProcess] celery@hostname ready.
```

### Test Email Sending

**Send a test registration email:**

```bash
curl -X POST http://localhost:8000/api/registration/complete \
  -H "Content-Type: application/json" \
  -d '{
    "user_name": "Test User",
    "user_email": "test@example.com"
  }'
```

**Send a test payment confirmation:**

```bash
curl -X POST http://localhost:8000/api/payment/complete \
  -H "Content-Type: application/json" \
  -d '{
    "user_name": "Test User",
    "user_email": "test@example.com",
    "plan_name": "Bootstrap",
    "amount": 29.99,
    "payment_method": "credit"
  }'
```

Check the Celery worker logs to see the email being processed.

### Monitor Email Logs

View sent emails in the admin dashboard:

http://localhost:8000/admin/stats

Or query the API directly:

```bash
curl http://localhost:8000/api/admin/emails?limit=10
```

---

## Database Setup

### SQLite (Default for Development)

MicroStack uses SQLite by default for development. No setup required!

The database file is created automatically:
- Location: `services/email-service/email_logs.db`
- Tables: `email_logs`, `payment_logs`, `stats_daily`

### Initialize Database

```bash
cd services/email-service
../../venv/bin/python -c "from database import init_db; init_db()"
```

### Seed Demo Data

To populate the database with demo data for testing:

```bash
python3 scripts/seed_demo_data.py
```

This creates:
- **150 email logs** (sent/failed, registration/payment)
- **75 payment logs** (various plans and methods)
- **30 days** of historical data

Output:
```
============================================================
MicroStack Demo Data Seeder
============================================================

Initializing database...
✓ Database initialized!

Generating 150 email logs...
  Created 20 email logs...
  Created 40 email logs...
  ...
✓ Created 150 email logs successfully!

Generating 75 payment logs...
  Created 10 payment logs...
  ...
✓ Created 75 payment logs successfully!

============================================================
SUMMARY
============================================================
Total email logs: 150
Total payment logs: 75

✓ Demo data seeding completed successfully!

You can now view the admin dashboard at:
  http://localhost:8000/admin/stats
============================================================
```

### PostgreSQL (Production)

For production, use PostgreSQL for better performance and scalability.

#### Install PostgreSQL

**Ubuntu/Debian:**
```bash
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

#### Create Database

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE microstack_db;
CREATE USER microstack_user WITH ENCRYPTED PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE microstack_db TO microstack_user;
\q
```

#### Update Environment Variables

Update `DATABASE_URL` in your `.env` files:

```bash
# SQLAlchemy format
DATABASE_URL=postgresql+asyncpg://microstack_user:your-secure-password@localhost:5432/microstack_db
```

#### Run Migrations

```bash
cd services/email-service
../../venv/bin/alembic upgrade head
```

---

## Production Deployment

### Option 1: VPS Deployment (Linux Server)

#### Prerequisites

- VPS with Ubuntu 20.04+ (DigitalOcean, Linode, AWS EC2, etc.)
- Domain name (optional, recommended)
- SSH access to server

#### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y python3-pip python3-venv nginx redis-server postgresql

# Install supervisor (process manager)
sudo apt install supervisor
```

#### Step 2: Deploy Code

```bash
# On your server
cd /var/www
sudo git clone https://github.com/your-org/microstack.git
cd microstack
sudo chown -R $USER:$USER /var/www/microstack
```

#### Step 3: Install Dependencies

```bash
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements-auth.txt
pip install gunicorn
```

#### Step 4: Configure Environment

```bash
# Copy and edit production environment file
cp .env.production .env
nano .env  # Edit with production values
```

#### Step 5: Setup Supervisor

Create `/etc/supervisor/conf.d/microstack.conf`:

```ini
[program:microstack-auth]
command=/var/www/microstack/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8001
directory=/var/www/microstack/services/auth-service
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/microstack/auth.err.log
stdout_logfile=/var/log/microstack/auth.out.log

[program:microstack-survey]
command=/var/www/microstack/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8002
directory=/var/www/microstack/services/survey-service
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/microstack/survey.err.log
stdout_logfile=/var/log/microstack/survey.out.log

[program:microstack-response]
command=/var/www/microstack/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8003
directory=/var/www/microstack/services/response-service
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/microstack/response.err.log
stdout_logfile=/var/log/microstack/response.out.log

[program:microstack-frontend]
command=/var/www/microstack/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
directory=/var/www/microstack/services/frontend
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/microstack/frontend.err.log
stdout_logfile=/var/log/microstack/frontend.out.log

[program:microstack-celery]
command=/var/www/microstack/venv/bin/celery -A email_tasks worker --loglevel=info
directory=/var/www/microstack/services/email-service
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/microstack/celery.err.log
stdout_logfile=/var/log/microstack/celery.out.log
```

Create log directory:
```bash
sudo mkdir -p /var/log/microstack
sudo chown www-data:www-data /var/log/microstack
```

Start supervisor:
```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start all
```

#### Step 6: Configure Nginx

Create `/etc/nginx/sites-available/microstack`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Auth Service
    location /auth/ {
        proxy_pass http://127.0.0.1:8001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Survey Service
    location /survey/ {
        proxy_pass http://127.0.0.1:8002/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Response Service
    location /response/ {
        proxy_pass http://127.0.0.1:8003/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Increase timeout for long-running requests
    proxy_connect_timeout 600s;
    proxy_send_timeout 600s;
    proxy_read_timeout 600s;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/microstack /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl restart nginx
```

#### Step 7: Setup SSL (HTTPS)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

### Option 2: Docker Deployment

#### Create Dockerfile

Create `Dockerfile` in project root:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements-auth.txt .
RUN pip install --no-cache-dir -r requirements-auth.txt

# Copy application code
COPY services /app/services
COPY scripts /app/scripts

# Expose ports
EXPOSE 8000 8001 8002 8003

# Default command
CMD ["uvicorn", "services.frontend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Create docker-compose.yml

```yaml
version: '3.8'

services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: microstack_db
      POSTGRES_USER: microstack_user
      POSTGRES_PASSWORD: your-secure-password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  auth-service:
    build: .
    command: uvicorn services.auth-service.main:app --host 0.0.0.0 --port 8001
    ports:
      - "8001:8001"
    environment:
      - DATABASE_URL=postgresql://microstack_user:your-secure-password@postgres:5432/microstack_db
      - JWT_SECRET=your-production-secret-key
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - redis
      - postgres

  survey-service:
    build: .
    command: uvicorn services.survey-service.main:app --host 0.0.0.0 --port 8002
    ports:
      - "8002:8002"
    depends_on:
      - redis

  response-service:
    build: .
    command: uvicorn services.response-service.main:app --host 0.0.0.0 --port 8003
    ports:
      - "8003:8003"
    depends_on:
      - redis

  frontend:
    build: .
    command: uvicorn services.frontend.main:app --host 0.0.0.0 --port 8000
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://microstack_user:your-secure-password@postgres:5432/microstack_db
      - REDIS_URL=redis://redis:6379/0
      - SMTP_HOST=smtp.gmail.com
      - SMTP_PORT=587
      - SMTP_USERNAME=your-email@gmail.com
      - SMTP_PASSWORD=your-app-password
    depends_on:
      - auth-service
      - survey-service
      - response-service
      - redis
      - postgres

  celery-worker:
    build: .
    command: celery -A services.email-service.email_tasks worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://microstack_user:your-secure-password@postgres:5432/microstack_db
      - REDIS_URL=redis://redis:6379/0
      - SMTP_HOST=smtp.gmail.com
      - SMTP_PORT=587
      - SMTP_USERNAME=your-email@gmail.com
      - SMTP_PASSWORD=your-app-password
    depends_on:
      - redis
      - postgres

volumes:
  redis_data:
  postgres_data:
```

#### Run with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Scale services (e.g., run 3 auth instances)
docker-compose up -d --scale auth-service=3
```

### Option 3: Platform as a Service (PaaS)

#### Render.com Deployment

1. **Create account** at https://render.com
2. **Create PostgreSQL database**
3. **Create Redis instance**
4. **Create Web Services** (one for each microservice):
   - Build Command: `pip install -r requirements-auth.txt`
   - Start Command: `uvicorn services.auth-service.main:app --host 0.0.0.0 --port $PORT`
5. **Add environment variables** in Render dashboard
6. **Deploy!**

#### Heroku Deployment

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login

# Create apps
heroku create microstack-auth
heroku create microstack-survey
heroku create microstack-response
heroku create microstack-frontend

# Add PostgreSQL and Redis
heroku addons:create heroku-postgresql:mini -a microstack-auth
heroku addons:create heroku-redis:mini -a microstack-auth

# Set environment variables
heroku config:set JWT_SECRET=your-secret -a microstack-auth

# Deploy
git push heroku main
```

---

## Monitoring and Maintenance

### Health Monitoring

Set up automated health checks:

```bash
#!/bin/bash
# health-check.sh

services=("8000" "8001" "8002" "8003")

for port in "${services[@]}"; do
    response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port/health)
    if [ "$response" == "200" ]; then
        echo "✅ Service on port $port is healthy"
    else
        echo "❌ Service on port $port is unhealthy (HTTP $response)"
        # Send alert (email, Slack, etc.)
    fi
done
```

Run every 5 minutes with cron:
```bash
*/5 * * * * /path/to/health-check.sh >> /var/log/microstack-health.log 2>&1
```

### Log Rotation

Configure logrotate for MicroStack logs:

Create `/etc/logrotate.d/microstack`:

```
/var/log/microstack/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        supervisorctl restart all
    endscript
}
```

### Database Backups

**SQLite backup:**
```bash
#!/bin/bash
# backup-db.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/microstack"
DB_PATH="/var/www/microstack/services/email-service/email_logs.db"

mkdir -p $BACKUP_DIR
cp $DB_PATH "$BACKUP_DIR/email_logs_$DATE.db"

# Keep only last 30 days
find $BACKUP_DIR -name "email_logs_*.db" -mtime +30 -delete
```

**PostgreSQL backup:**
```bash
pg_dump -U microstack_user -d microstack_db > backup_$(date +%Y%m%d).sql
```

Automate with cron (daily at 2 AM):
```bash
0 2 * * * /path/to/backup-db.sh
```

### Monitoring Tools

**Prometheus + Grafana** (recommended for production):

1. Install Prometheus exporter:
```bash
pip install prometheus-fastapi-instrumentator
```

2. Add to FastAPI apps:
```python
from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI()
Instrumentator().instrument(app).expose(app)
```

3. Configure Prometheus to scrape metrics
4. Create Grafana dashboards

### Performance Monitoring

Check system resources:

```bash
# CPU and memory usage
top
htop

# Service-specific stats
ps aux | grep uvicorn

# Network connections
netstat -tulpn | grep LISTEN

# Disk usage
df -h
du -sh /var/log/microstack/
```

---

## Troubleshooting

### Common Issues

#### Issue 1: Port Already in Use

**Error:**
```
OSError: [Errno 98] Address already in use
```

**Solution:**
```bash
# Find process using the port
lsof -ti:8001

# Kill the process
kill -9 $(lsof -ti:8001)

# Or use make command
make clean-ports
make start
```

#### Issue 2: Redis Connection Failed

**Error:**
```
ConnectionRefusedError: [Errno 111] Connection refused
```

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not, start Redis
sudo systemctl start redis

# Or on macOS
brew services start redis
```

#### Issue 3: Database Not Found

**Error:**
```
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) unable to open database file
```

**Solution:**
```bash
# Create database directory
mkdir -p services/email-service

# Initialize database
cd services/email-service
../../venv/bin/python -c "from database import init_db; init_db()"
```

#### Issue 4: Module Not Found

**Error:**
```
ModuleNotFoundError: No module named 'fastapi'
```

**Solution:**
```bash
# Ensure virtual environment is activated
source venv/bin/activate

# Reinstall dependencies
pip install -r requirements-auth.txt
```

#### Issue 5: SMTP Authentication Failed

**Error:**
```
SMTPAuthenticationError: (535, b'5.7.8 Username and Password not accepted')
```

**Solution:**
1. Enable 2FA on Gmail
2. Generate App Password at https://myaccount.google.com/apppasswords
3. Update `.env` with the 16-character app password
4. Restart Celery worker

#### Issue 6: Celery Worker Not Processing Tasks

**Symptoms:**
- Emails not being sent
- Celery logs show no activity

**Solution:**
```bash
# Check if Celery worker is running
ps aux | grep celery

# Check if Redis is accessible
redis-cli ping

# Restart Celery worker
pkill -f celery
cd services/email-service
../../venv/bin/celery -A email_tasks worker --loglevel=info
```

#### Issue 7: JWT Token Invalid

**Error:**
```
401 Unauthorized: Token inválido
```

**Solution:**
1. Ensure `JWT_SECRET` is the same across all services
2. Check token expiration (default 30 minutes)
3. Verify token format: `Authorization: Bearer <token>`

#### Issue 8: CORS Errors in Browser

**Error:**
```
Access to fetch at 'http://localhost:8001/login' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solution:**

Update CORS settings in service `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Getting Help

**Check logs:**
```bash
# All services
make logs

# Specific service
tail -f logs/auth-service.log
tail -f logs/frontend.log
```

**Service status:**
```bash
make status
make health
```

**Restart services:**
```bash
make restart
```

**Check Swagger documentation:**
- http://localhost:8001/docs - Interactive API docs

**Test endpoints:**
```bash
curl -X GET http://localhost:8001/health
curl -X POST http://localhost:8001/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"
```

---

## Quick Reference

### Common Commands

| Task | Command |
|------|---------|
| Start all services | `make start` |
| Stop all services | `make stop` |
| Restart services | `make restart` |
| View logs | `make logs` |
| Check status | `make status` |
| Check health | `make health` |
| Clean temp files | `make clean` |
| Run tests | `make test` |
| Development mode | `make dev` |

### Service Ports

| Service | Port | Purpose |
|---------|------|---------|
| Frontend | 8000 | Web UI, Admin Dashboard |
| Auth | 8001 | Authentication, JWT |
| Survey | 8002 | Survey management |
| Response | 8003 | Survey responses |
| Redis | 6379 | Celery message broker |
| PostgreSQL | 5432 | Database (production) |

### Environment Files

| File | Purpose |
|------|---------|
| `.env` | Local development |
| `.env.production` | Production deployment |
| `services/auth-service/.env` | Auth service config |
| `services/email-service/.env` | Email & Celery config |

### Important URLs

| Resource | URL |
|----------|-----|
| Admin Dashboard | http://localhost:8000/admin/stats |
| API Docs (Auth) | http://localhost:8001/docs |
| API Docs (Survey) | http://localhost:8002/docs |
| API Docs (Response) | http://localhost:8003/docs |
| Redis CLI | `redis-cli` |

---

**Last Updated:** 2024-01-15
**Version:** 2.0.0

For additional support, consult the [PROJECT-DOCUMENTATION.md](./PROJECT-DOCUMENTATION.md) and [API-REFERENCE.md](./API-REFERENCE.md).
