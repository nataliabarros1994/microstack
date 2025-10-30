#!/bin/bash

echo "🚀 Iniciando MicroStack Services..."
echo "===================================="

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Activate virtual environment
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "⚠️  Virtual environment não encontrado. Execute ./setup.sh primeiro."
    exit 1
fi

# Array para armazenar PIDs
declare -a PIDS=()

# Função para cleanup
cleanup() {
    echo ""
    echo "🛑 Parando todos os serviços..."

    for pid in "${PIDS[@]}"; do
        if ps -p $pid > /dev/null 2>&1; then
            kill $pid 2>/dev/null
            echo "   ✓ Processo $pid parado"
        fi
    done

    # Também tentar parar por nome
    pkill -f "uvicorn main:app" 2>/dev/null
    pkill -f "next dev" 2>/dev/null

    echo "✅ Todos os serviços foram parados"
    exit 0
}

# Capturar sinais de interrupção
trap cleanup SIGINT SIGTERM

# Parar processos existentes primeiro
echo "🧹 Limpando processos antigos..."
pkill -f "uvicorn main:app" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 2

# Criar diretório para logs
mkdir -p logs

# 1. Iniciar Survey Service (porta 8001)
echo ""
echo "📊 Iniciando Survey Service (porta 8001)..."
cd services/survey-service
uvicorn main:app --reload --port 8001 > ../../logs/survey-service.log 2>&1 &
SURVEY_PID=$!
PIDS+=($SURVEY_PID)
echo "   PID: $SURVEY_PID"
cd ../..
sleep 2

# 2. Iniciar Response Service (porta 8002)
echo ""
echo "📝 Iniciando Response Service (porta 8002)..."
cd services/response-service
uvicorn main:app --reload --port 8002 > ../../logs/response-service.log 2>&1 &
RESPONSE_PID=$!
PIDS+=($RESPONSE_PID)
echo "   PID: $RESPONSE_PID"
cd ../..
sleep 2

# 3. Verificar se Auth Service existe
if [ -d "services/auth-service" ]; then
    echo ""
    echo "🔐 Iniciando Auth Service (porta 8000)..."
    cd services/auth-service
    if [ -f "main.py" ]; then
        uvicorn main:app --reload --port 8000 > ../../logs/auth-service.log 2>&1 &
        AUTH_PID=$!
        PIDS+=($AUTH_PID)
        echo "   PID: $AUTH_PID"
    else
        echo "   ⚠️  main.py não encontrado, pulando Auth Service"
    fi
    cd ../..
    sleep 2
fi

# 4. Iniciar Frontend (web-app)
echo ""
echo "⚛️  Iniciando Frontend web-app (porta 3000)..."
cd web-app
npm run dev > ../logs/web-app.log 2>&1 &
FRONTEND_PID=$!
PIDS+=($FRONTEND_PID)
echo "   PID: $FRONTEND_PID"
cd ..
sleep 3

echo ""
echo "===================================="
echo "✅ Todos os serviços foram iniciados!"
echo "===================================="
echo ""
echo "📍 URLs de Acesso:"
echo "   🌐 Frontend (web-app):     http://localhost:3000"
echo "   📊 Survey API:             http://localhost:8001/docs"
echo "   📝 Response API:           http://localhost:8002/docs"
if [ ! -z "$AUTH_PID" ]; then
    echo "   🔐 Auth API:               http://localhost:8000/docs"
fi
echo ""
echo "📋 Logs disponíveis em:"
echo "   logs/survey-service.log"
echo "   logs/response-service.log"
if [ ! -z "$AUTH_PID" ]; then
    echo "   logs/auth-service.log"
fi
echo "   logs/web-app.log"
echo ""
echo "💡 Dicas:"
echo "   - Pressione Ctrl+C para parar todos os serviços"
echo "   - Use 'tail -f logs/[service].log' para ver logs em tempo real"
echo "   - Admin Frontend: cd web-admin && npm run dev (porta 3001)"
echo ""
echo "⏳ Aguardando... (Ctrl+C para parar)"

# Aguardar indefinidamente
while true; do
    sleep 1

    # Verificar se algum serviço morreu
    for pid in "${PIDS[@]}"; do
        if ! ps -p $pid > /dev/null 2>&1; then
            echo "⚠️  Processo $pid parou inesperadamente"
        fi
    done
done
