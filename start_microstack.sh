#!/bin/bash

echo "🚀 Iniciando MicroStack Platform..."

# Parar serviços existentes
echo "🛑 Parando serviços anteriores..."
pkill -f "python main.py" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 2

echo "📊 Iniciando Survey Service (porta 8000)..."
cd services/survey-service
python main.py &
SURVEY_PID=$!
cd ../..

echo "🔐 Iniciando Auth Service (porta 8002)..."
cd services/auth-service
python main.py &
AUTH_PID=$!
cd ../..

echo "📝 Iniciando Response Service (porta 8003)..."
cd services/response-service
python main.py &
RESPONSE_PID=$!
cd ../..

echo "🌐 Iniciando Frontend (porta 3000)..."
cd web-app
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "⏳ Aguardando serviços inicializarem..."
sleep 8

echo ""
echo "🎯 Testando conectividade..."
curl -s http://localhost:8000/health >/dev/null && echo "✅ Survey Service OK" || echo "❌ Survey Service FALHOU"
curl -s http://localhost:8002/health >/dev/null && echo "✅ Auth Service OK" || echo "❌ Auth Service FALHOU" 
curl -s http://localhost:8003/health >/dev/null && echo "✅ Response Service OK" || echo "❌ Response Service FALHOU"

echo ""
echo "🎉 MicroStack Platform Iniciada!"
echo ""
echo "📍 Endpoints:"
echo "   📊 Survey Service:   http://localhost:8000"
echo "   🔐 Auth Service:     http://localhost:8002"
echo "   📝 Response Service: http://localhost:8003"
echo "   🌐 Frontend:         http://localhost:3000"
echo ""
echo "📚 Documentação:"
echo "   📋 Survey API Docs:  http://localhost:8000/docs"
echo "   🔑 Auth API Docs:    http://localhost:8002/docs"
echo "   📝 Response API Docs: http://localhost:8003/docs"
echo ""
echo "🛑 Pressione Ctrl+C para parar todos os serviços"

# Aguardar Ctrl+C
trap 'echo ""; echo "🛑 Parando serviços..."; kill $SURVEY_PID $AUTH_PID $RESPONSE_PID $FRONTEND_PID 2>/dev/null; exit' INT
wait
