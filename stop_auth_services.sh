#!/bin/bash

# Script para parar todos os serviços de autenticação
# MicroStack Platform

echo "======================================================================"
echo "  PARANDO MICROSTACK AUTH SYSTEM"
echo "======================================================================"
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Função para matar processos nas portas
kill_port() {
    PORT=$1
    SERVICE=$2
    PID=$(lsof -ti:$PORT 2>/dev/null)
    if [ ! -z "$PID" ]; then
        echo -e "${YELLOW}🛑 Parando $SERVICE (porta $PORT, PID: $PID)...${NC}"
        kill -9 $PID 2>/dev/null
        sleep 1
        echo -e "${GREEN}✅ $SERVICE parado!${NC}"
    else
        echo -e "${YELLOW}ℹ️  $SERVICE não está rodando na porta $PORT${NC}"
    fi
}

# Parar serviços
kill_port 8001 "Auth Service"
kill_port 8002 "Survey Service"
kill_port 8003 "Response Service"

# Remover PIDs salvos
rm -f logs/auth.pid logs/survey.pid logs/response.pid

echo ""
echo "======================================================================"
echo -e "${GREEN}✅ TODOS OS SERVIÇOS FORAM PARADOS!${NC}"
echo "======================================================================"
echo ""
