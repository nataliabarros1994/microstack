#!/bin/bash

echo "========================================="
echo "🚀 Iniciando Auth Service (Python)"
echo "========================================="
echo ""

cd services/auth-service

# Check if PostgreSQL database exists
echo "📦 Verificando PostgreSQL..."
if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw microstack_auth; then
    echo "✅ Database microstack_auth existe"
else
    echo "⚠️  Database microstack_auth não existe. Criando..."
    psql -U postgres -c "CREATE DATABASE microstack_auth;"
fi

# Create virtualenv if doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Criando virtualenv..."
    python3 -m venv venv
fi

# Activate virtualenv
echo "🔧 Ativando virtualenv..."
source venv/bin/activate

# Install dependencies
echo "📦 Instalando dependências..."
pip install -q -r requirements.txt

echo ""
echo "========================================="
echo "✅ Pronto! Iniciando Auth Service..."
echo "========================================="
echo ""
echo "📍 URL: http://localhost:8000"
echo "📍 Docs: http://localhost:8000/docs"
echo ""
echo "Para testar:"
echo "  curl http://localhost:8000/health"
echo ""

# Start service
uvicorn main:app --reload --host 0.0.0.0 --port 8000
