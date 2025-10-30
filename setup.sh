#!/bin/bash

echo "🚀 Setting up MicroStack environment..."

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip

# Install base dependencies
echo "Installing base FastAPI dependencies..."
pip install fastapi==0.104.1 uvicorn==0.24.0 sqlalchemy==2.0.23 psycopg2-binary==2.9.9 pydantic==2.5.0
pip install python-jose[cryptography]==3.3.0 passlib[bcrypt]==1.7.4 python-multipart==0.0.6 alembic==1.12.1

# Install service-specific dependencies
echo "Installing Auth Service dependencies..."
if [ -f "services/auth-service/requirements.txt" ]; then
    cd services/auth-service && pip install -r requirements.txt && cd ../..
else
    echo "⚠️  services/auth-service/requirements.txt not found"
fi

echo "Installing Survey Service dependencies..."
if [ -f "services/survey-service/requirements.txt" ]; then
    cd services/survey-service && pip install -r requirements.txt && cd ../..
else
    echo "⚠️  services/survey-service/requirements.txt not found"
fi

echo "Installing Response Service dependencies..."
if [ -f "services/response-service/requirements.txt" ]; then
    cd services/response-service && pip install -r requirements.txt && cd ../..
else
    echo "⚠️  services/response-service/requirements.txt not found"
fi

# Setup frontend
echo "Setting up frontend..."
cd web-admin

# Install Node.js dependencies if package.json exists
if [ -f "package.json" ]; then
    echo "Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "⚠️  package.json not found in web-admin/"
fi

cd ..

echo ""
echo "✅ Setup completed!"
echo ""
echo "================================================"
echo "📋 Next Steps:"
echo "================================================"
echo ""
echo "1. Start Docker services:"
echo "   cd infrastructure/docker"
echo "   docker-compose -f docker-compose.dev.yml up -d"
echo ""
echo "2. Test Python services:"
echo "   source venv/bin/activate"
echo "   cd services/survey-service && uvicorn main:app --reload --port 8001"
echo "   cd services/response-service && uvicorn main:app --reload --port 8002"
echo "   cd services/auth-service && uvicorn main:app --reload --port 8000"
echo ""
echo "3. Start frontend:"
echo "   cd web-admin && npm run dev"
echo ""
echo "4. Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Auth API: http://localhost:8000/docs"
echo "   Survey API: http://localhost:8001/docs"
echo "   Response API: http://localhost:8002/docs"
echo ""
echo "================================================"
