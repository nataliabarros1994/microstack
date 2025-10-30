#!/bin/bash

# ============================================================================
# run-simple.sh - Versão Simples (NÃO RECOMENDADO)
# ============================================================================
#
# AVISO: Este é um script básico. Para uma solução completa, use:
#   - make start (recomendado)
#   - ./run-all.sh start (alternativa)
#
# Este script simples não tem:
#   - Gerenciamento de PIDs (difícil de parar)
#   - Limpeza de portas (pode dar erro)
#   - Logs estruturados
#   - Health checks
#
# ============================================================================

echo "🚀 Iniciando serviços MicroStack (modo simples)..."
echo ""

# Limpar portas antes (importante!)
echo "🧹 Limpando portas antigas..."
lsof -ti:8001,8002,8003 | xargs kill -9 2>/dev/null || true
sleep 1

# IMPORTANTE: Usar o caminho correto do diretório
# Não pode usar 'services.auth-service' porque Python não aceita hífens

echo "📍 Iniciando Auth Service (porta 8001)..."
cd services/auth-service && ../../venv/bin/uvicorn main:app --reload --port 8001 &
cd ../..

echo "📍 Iniciando Survey Service (porta 8002)..."
cd services/survey-service && ../../venv/bin/uvicorn main:app --reload --port 8002 &
cd ../..

echo "📍 Iniciando Response Service (porta 8003)..."
cd services/response-service && ../../venv/bin/uvicorn main:app --reload --port 8003 &
cd ../..

sleep 3

echo ""
echo "✅ All services started!"
echo ""
echo "📍 URLs:"
echo "   Auth Service:     http://127.0.0.1:8001"
echo "   Survey Service:   http://127.0.0.1:8002"
echo "   Response Service: http://127.0.0.1:8003"
echo ""
echo "📖 Documentação:"
echo "   Auth Service:     http://127.0.0.1:8001/docs"
echo "   Survey Service:   http://127.0.0.1:8002/docs"
echo "   Response Service: http://127.0.0.1:8003/docs"
echo ""
echo "⚠️  AVISO: Para parar os serviços, você precisa matar os processos manualmente:"
echo "   lsof -ti:8001,8002,8003 | xargs kill -9"
echo ""
echo "💡 TIP: Use './run-all.sh start' ou 'make start' para uma solução melhor!"
echo ""
