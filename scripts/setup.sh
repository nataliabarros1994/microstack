#!/bin/bash

###############################################################################
# MicroStack Setup Script
# Script para configuração inicial do ambiente de desenvolvimento
###############################################################################

set -e  # Exit on error

echo "🚀 Setting up MicroStack development environment..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${BLUE}==>${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

print_success "Docker is installed"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

print_success "Docker Compose is installed"

# Create .env files from examples
print_step "Creating .env files from examples..."

# API Gateway
if [ ! -f api-gateway/.env ]; then
    cp api-gateway/.env.example api-gateway/.env
    print_success "Created api-gateway/.env"
else
    print_warning "api-gateway/.env already exists, skipping"
fi

# Auth Service
if [ ! -f services/auth-service/.env ]; then
    cp services/auth-service/.env.example services/auth-service/.env
    print_success "Created services/auth-service/.env"
else
    print_warning "services/auth-service/.env already exists, skipping"
fi

# Web Admin
if [ ! -f web-admin/.env ]; then
    cp web-admin/.env.example web-admin/.env
    print_success "Created web-admin/.env"
else
    print_warning "web-admin/.env already exists, skipping"
fi

# Install shared dependencies
print_step "Installing shared package dependencies..."
cd shared && npm install
print_success "Shared dependencies installed"

# Build shared package
print_step "Building shared package..."
npm run build
print_success "Shared package built"

# Generate Pydantic models
print_step "Generating Pydantic models from Zod schemas..."
npm run generate:pydantic
print_success "Pydantic models generated"

cd ..

# Install API Gateway dependencies
print_step "Installing API Gateway dependencies..."
cd api-gateway && npm install
print_success "API Gateway dependencies installed"
cd ..

# Install Web Admin dependencies
print_step "Installing Web Admin dependencies..."
cd web-admin && npm install
print_success "Web Admin dependencies installed"
cd ..

# Create Python virtual environment for auth service
print_step "Creating Python virtual environment for Auth Service..."
cd services/auth-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
print_success "Auth Service virtual environment created"
deactivate
cd ../..

echo ""
echo "========================================="
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo "========================================="
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Start the development environment:"
echo "   cd infrastructure/docker"
echo "   docker-compose -f docker-compose.dev.yml up"
echo ""
echo "2. Access the services:"
echo "   - API Gateway:     http://localhost:3000"
echo "   - Auth Service:    http://localhost:8000"
echo "   - Web Admin:       http://localhost:3001"
echo "   - RabbitMQ UI:     http://localhost:15672 (admin/admin)"
echo ""
echo "3. Check health:"
echo "   curl http://localhost:3000/health"
echo ""
echo "Happy coding! 🎉"
