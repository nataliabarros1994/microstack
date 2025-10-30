#!/bin/bash

echo "🚀 COMPLETE MICROSTACK SETUP"
echo "================================"

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# 1. Setup PostgreSQL Databases (via Docker)
echo ""
echo "📊 Setting up PostgreSQL databases via Docker..."
cd infrastructure/docker
docker-compose -f docker-compose.dev.yml up -d postgres
sleep 5

# Create databases
docker-compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -c "CREATE DATABASE survey_service;" 2>/dev/null || echo "   Survey service DB already exists"
docker-compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -c "CREATE DATABASE response_service;" 2>/dev/null || echo "   Response service DB already exists"
docker-compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -c "CREATE DATABASE auth_service;" 2>/dev/null || echo "   Auth service DB already exists"

cd ../..

# 2. Setup Python Environment
echo ""
echo "🐍 Setting up Python environment..."

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "   Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
echo "   Installing base dependencies..."
pip install --upgrade pip -q
pip install fastapi==0.104.1 uvicorn==0.24.0 sqlalchemy==2.0.23 psycopg2-binary==2.9.9 pydantic==2.5.0 -q
pip install python-jose[cryptography]==3.3.0 passlib[bcrypt]==1.7.4 python-multipart==0.0.6 alembic==1.12.1 -q

# Install service-specific dependencies
echo "   Installing service dependencies..."
if [ -f "services/auth-service/requirements.txt" ]; then
    cd services/auth-service && pip install -r requirements.txt -q && cd ../..
fi

if [ -f "services/survey-service/requirements.txt" ]; then
    cd services/survey-service && pip install -r requirements.txt -q && cd ../..
fi

if [ -f "services/response-service/requirements.txt" ]; then
    cd services/response-service && pip install -r requirements.txt -q && cd ../..
fi

# 3. Setup Frontend
echo ""
echo "⚛️ Setting up frontend..."
cd web-app

# Verify package.json exists
if [ ! -f "package.json" ]; then
    echo "   ⚠️  package.json not found! Please create it first."
    exit 1
fi

# Install npm dependencies
echo "   Installing npm dependencies..."
npm install

cd ..

# 4. Test Everything
echo ""
echo "🧪 Testing services..."
echo ""

echo "✅ Backend Services:"
cd services/survey-service && python3 -c "from main import app; print('   ✅ Survey Service - OK')" 2>/dev/null || echo "   ⚠️  Survey Service - Check configuration"
cd ../response-service && python3 -c "from main import app; print('   ✅ Response Service - OK')" 2>/dev/null || echo "   ⚠️  Response Service - Check configuration"
cd ../..

echo ""
echo "✅ Frontend:"
cd web-app
if [ -d "node_modules" ]; then
    echo "   ✅ Frontend dependencies installed"
else
    echo "   ⚠️  Frontend dependencies missing"
fi
cd ..

# 5. Show status
echo ""
echo "📋 Docker Services Status:"
cd infrastructure/docker
docker-compose -f docker-compose.dev.yml ps
cd ../..

echo ""
echo "================================"
echo "🎉 SETUP COMPLETED!"
echo "================================"
echo ""
echo "📖 To start the application:"
echo ""
echo "1. Start Docker services (if not running):"
echo "   cd infrastructure/docker"
echo "   docker-compose -f docker-compose.dev.yml up -d"
echo ""
echo "2. Start Backend Services (in separate terminals):"
echo "   Terminal 1: cd services/survey-service && uvicorn main:app --reload --port 8001"
echo "   Terminal 2: cd services/response-service && uvicorn main:app --reload --port 8002"
echo "   Terminal 3: cd services/auth-service && uvicorn main:app --reload --port 8000"
echo ""
echo "3. Start Frontend:"
echo "   cd web-app && npm run dev"
echo ""
echo "📍 Access points:"
echo "   Frontend:      http://localhost:3000"
echo "   Survey API:    http://localhost:8001/docs"
echo "   Response API:  http://localhost:8002/docs"
echo "   Auth API:      http://localhost:8000/docs"
echo ""
echo "🔍 Admin Frontend (alternative):"
echo "   cd web-admin && npm run dev"
echo "   Access:        http://localhost:3001"
echo ""
