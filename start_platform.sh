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
cd ../..

echo "🔐 Iniciando Auth Service (porta 8002)..."
cd services/auth-service
python main.py &
cd ../..

echo "📝 Iniciando Response Service (porta 8003)..."
cd services/response-service
python main.py &
cd ../..

echo "🌐 Iniciando Frontend (porta 3000)..."
cd web-app
npm run dev &
cd ..

echo ""
echo "✅ MicroStack Platform Iniciada!"
echo ""
echo "📍 Serviços:"
echo "   📊 Survey Service:   http://localhost:8000"
echo "   🔐 Auth Service:     http://localhost:8002" 
echo "   📝 Response Service: http://localhost:8003"
echo "   🌐 Frontend:         http://localhost:3000"
echo ""
echo "⏳ Aguardando serviços inicializarem..."
sleep 5

echo ""
echo "🎯 Testando serviços..."
curl -s http://localhost:8000/health && echo " ✅ Survey Service OK" || echo " ❌ Survey Service FALHOU"
curl -s http://localhost:8002/health && echo " ✅ Auth Service OK" || echo " ❌ Auth Service FALHOU"
curl -s http://localhost:8003/health && echo " ✅ Response Service OK" || echo " ❌ Response Service FALHOU"

echo ""
echo "🎉 Aplicação pronta! Acesse: http://localhost:3000"
echo "🛑 Pressione Ctrl+C para parar todos os serviços"

# Manter script rodando
wait
