#!/bin/bash

# MicroStack - Run All Services Script
echo "======================================"
echo "   MicroStack Services Launcher"
echo "======================================"
echo ""

# Create logs directory
mkdir -p logs

# Function to check service health
check_health() {
    local name=$1
    local port=$2
    local max_attempts=15
    local attempt=0

    echo "Waiting for $name..."
    while [ $attempt -lt $max_attempts ]; do
        if curl -s -f "http://localhost:$port/health" > /dev/null 2>&1; then
            echo "✓ $name is healthy!"
            return 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done
    echo "✗ $name failed to start"
    return 1
}

echo "Starting Auth Service (port 8001)..."
cd services/auth-service && ../../venv/bin/python main.py > ../../logs/auth.log 2>&1 &
cd ../..
sleep 2

echo "Starting Survey Service (port 8002)..."
cd services/survey-service && ../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8002 > ../../logs/survey.log 2>&1 &
cd ../..
sleep 2

echo "Starting Response Service (port 8003)..."
cd services/response-service && ../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8003 > ../../logs/response.log 2>&1 &
cd ../..
sleep 2

echo "Starting Frontend Service (port 8000)..."
cd services/frontend && ../../venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 > ../../logs/frontend.log 2>&1 &
cd ../..
sleep 3

echo ""
echo "Checking service health..."
echo ""

check_health "Auth Service" 8001
check_health "Survey Service" 8002
check_health "Response Service" 8003
check_health "Frontend Service" 8000

echo ""
echo "======================================"
echo "   All Services Started!"
echo "======================================"
echo ""
echo "Access the application at:"
echo "  🌐 http://localhost:8000"
echo ""
echo "Other services:"
echo "  Auth Service:     http://localhost:8001/docs"
echo "  Survey Service:   http://localhost:8002/docs"
echo "  Response Service: http://localhost:8003/docs"
echo ""
echo "Press Ctrl+C to stop (services will keep running in background)"
