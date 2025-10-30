#!/bin/bash

echo "🚀 Iniciando todos os serviços..."

# Parar serviços existentes
echo "🛑 Parando serviços existentes..."
pkill -f "python main.py" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 2

# Iniciar Survey Service na porta 8000
echo "📊 Iniciando Survey Service (porta 8000)..."
cd services/survey-service
python main.py &
SURVEY_PID=$!
cd ../..
sleep 3

# Iniciar Response Service na porta 8003
echo "📝 Iniciando Response Service (porta 8003)..."
cd services/response-service
python main.py &
RESPONSE_PID=$!
cd ../..
sleep 3

# Iniciar Auth Service na porta 8002
echo "🔐 Iniciando Auth Service (porta 8002)..."
cd services/auth-service
python main.py &
AUTH_PID=$!
cd ../..
sleep 3

# Iniciar Frontend
echo "🌐 Iniciando Frontend (porta 3000)..."
cd web-app
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Todos os serviços iniciados!"
echo "📊 Survey Service:    http://localhost:8000"
echo "📝 Response Service:  http://localhost:8003"
echo "🔐 Auth Service:      http://localhost:8002"
echo "🌐 Frontend:          http://localhost:3000"
echo ""
echo "Pressione Ctrl+C para parar todos os serviços"

# Aguardar Ctrl+C
trap 'echo ""; echo "🛑 Parando serviços..."; kill $SURVEY_PID $RESPONSE_PID $AUTH_PID $FRONTEND_PID 2>/dev/null; exit' INT
wait
