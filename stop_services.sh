#!/bin/bash

echo "🛑 Parando MicroStack Services..."
echo "===================================="

# Parar processos do FastAPI
echo "📊 Parando Survey Service..."
pkill -f "uvicorn main:app --reload --port 8001" 2>/dev/null && echo "   ✓ Survey Service parado" || echo "   - Não estava rodando"

echo "📝 Parando Response Service..."
pkill -f "uvicorn main:app --reload --port 8002" 2>/dev/null && echo "   ✓ Response Service parado" || echo "   - Não estava rodando"

echo "🔐 Parando Auth Service..."
pkill -f "uvicorn main:app --reload --port 8000" 2>/dev/null && echo "   ✓ Auth Service parado" || echo "   - Não estava rodando"

# Parar todos os uvicorn (caso tenha algum perdido)
pkill -f "uvicorn" 2>/dev/null

# Parar Next.js dev servers
echo "⚛️  Parando Frontend (web-app)..."
pkill -f "next dev" 2>/dev/null && echo "   ✓ Frontend parado" || echo "   - Não estava rodando"

echo ""
echo "===================================="
echo "✅ Todos os serviços foram parados!"
echo "===================================="

# Verificar se ainda há processos rodando
echo ""
echo "🔍 Verificando processos restantes..."
if pgrep -f "uvicorn\|next dev" > /dev/null; then
    echo "⚠️  Ainda há processos rodando:"
    ps aux | grep -E "uvicorn|next dev" | grep -v grep
else
    echo "✓ Nenhum processo restante"
fi
