#!/bin/bash

# ============================================================================
# test-health.sh - Testar Health Endpoints
# ============================================================================
#
# Este script testa os endpoints /health de todos os três serviços
#
# USO:
#   ./test-health.sh
#
# ============================================================================

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}======================================================================${NC}"
echo -e "${BLUE}  🏥 TESTANDO HEALTH ENDPOINTS${NC}"
echo -e "${BLUE}======================================================================${NC}"
echo ""

# Função para testar endpoint
test_health() {
    local SERVICE_NAME=$1
    local PORT=$2
    local URL="http://localhost:${PORT}/health"

    echo -n "Testing ${SERVICE_NAME} (${URL})... "

    RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/health_response.json "$URL" 2>/dev/null)
    HTTP_CODE="${RESPONSE: -3}"

    if [ "$HTTP_CODE" = "200" ]; then
        BODY=$(cat /tmp/health_response.json)
        echo -e "${GREEN}✅ OK${NC}"
        echo "   Response: $BODY"
    else
        echo -e "${RED}❌ FAILED${NC}"
        echo "   HTTP Code: $HTTP_CODE"
    fi
    echo ""
}

# Testar cada serviço
test_health "Auth Service" 8001
test_health "Survey Service" 8002
test_health "Response Service" 8003

# Limpar arquivo temporário
rm -f /tmp/health_response.json

echo -e "${BLUE}======================================================================${NC}"
echo -e "${BLUE}  ✅ TESTES CONCLUÍDOS${NC}"
echo -e "${BLUE}======================================================================${NC}"
echo ""
echo -e "${YELLOW}Dica: Se algum serviço falhou, verifique se está rodando:${NC}"
echo "  make status"
echo "  ou"
echo "  ./run-all.sh status"
echo ""
