#!/bin/bash

# ============================================================================
# stop-all.sh - MicroStack Platform
# ============================================================================
#
# Script rápido para parar todos os serviços
#
# COMO USAR:
#   ./stop-all.sh
#
# ============================================================================

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configurações
LOG_DIR="logs"
AUTH_PID="${LOG_DIR}/auth.pid"
SURVEY_PID="${LOG_DIR}/survey.pid"
RESPONSE_PID="${LOG_DIR}/response.pid"

echo -e "${YELLOW}🛑 Parando todos os serviços MicroStack...${NC}"
echo ""

# Função para parar serviço
stop_service() {
    local SERVICE_NAME=$1
    local PID_FILE=$2

    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")

        if ps -p $PID > /dev/null 2>&1; then
            echo -e "${YELLOW}   Parando $SERVICE_NAME (PID: $PID)...${NC}"
            kill -15 $PID 2>/dev/null || true
            sleep 1

            # Forçar se necessário
            if ps -p $PID > /dev/null 2>&1; then
                kill -9 $PID 2>/dev/null || true
            fi
        fi

        rm -f "$PID_FILE"
    fi
}

# Parar cada serviço
stop_service "Auth Service" "$AUTH_PID"
stop_service "Survey Service" "$SURVEY_PID"
stop_service "Response Service" "$RESPONSE_PID"

# Limpar portas forçadamente
echo -e "${YELLOW}🧹 Limpando portas...${NC}"
lsof -ti:8001,8002,8003 | xargs kill -9 2>/dev/null || true

echo ""
echo -e "${GREEN}✅ Todos os serviços foram parados!${NC}"
