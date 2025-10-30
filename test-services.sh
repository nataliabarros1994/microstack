#!/bin/bash

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║     🧪 TESTE COMPLETO DOS SERVIÇOS MICROSAAS             ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_service() {
    local name=$1
    local url=$2

    echo -n "Testing $name... "

    if curl -s -f -o /dev/null "$url"; then
        echo -e "${GREEN}✓ OK${NC}"
        return 0
    else
        echo -e "${RED}✗ FAILED${NC}"
        return 1
    fi
}

echo "🔍 Testando serviços backend..."
echo ""

test_service "Auth Service    " "http://localhost:8000/"
test_service "Survey Service  " "http://localhost:8001/"
test_service "Response Service" "http://localhost:8002/"
test_service "API Gateway     " "http://localhost:3000/"
test_service "Web Admin       " "http://localhost:3001/"

echo ""
echo "📊 Testando database..."
echo ""

if docker exec microstack-postgres-survey psql -U postgres -d microstack_survey -c "SELECT COUNT(*) FROM survey_templates;" > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} PostgreSQL Survey Database OK"
    TEMPLATE_COUNT=$(docker exec microstack-postgres-survey psql -U postgres -d microstack_survey -t -c "SELECT COUNT(*) FROM survey_templates;")
    echo "  Templates disponíveis: $TEMPLATE_COUNT"
else
    echo -e "${RED}✗${NC} PostgreSQL Survey Database FAILED"
fi

echo ""
echo "🌐 URLs Disponíveis:"
echo ""
echo "  📝 Survey List:    http://localhost:3001/surveys"
echo "  🏗️  Survey Builder: http://localhost:3001/surveys/builder"
echo "  📊 Analytics:      http://localhost:3001/surveys/[id]/analytics"
echo "  🔐 Login:          http://localhost:3001/auth/login"
echo "  📖 Survey API:     http://localhost:8001/docs"
echo "  📖 Response API:   http://localhost:8002/docs"
echo ""

# Try to open browser
echo "🌐 Tentando abrir navegador..."
if command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:3001/surveys" 2>/dev/null &
    echo -e "${GREEN}✓${NC} Navegador aberto!"
elif command -v open &> /dev/null; then
    open "http://localhost:3001/surveys" 2>/dev/null &
    echo -e "${GREEN}✓${NC} Navegador aberto!"
else
    echo -e "${YELLOW}⚠${NC} Abra manualmente: http://localhost:3001/surveys"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║           ✅ TESTE COMPLETO!                             ║"
echo "╚═══════════════════════════════════════════════════════════╝"
