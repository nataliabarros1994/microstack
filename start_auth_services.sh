#!/bin/bash

# Script para iniciar todos os serviços de autenticação
# MicroStack Platform - Sistema de Autenticação Integrado

echo "======================================================================"
echo "  INICIANDO MICROSTACK AUTH SYSTEM"
echo "======================================================================"
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se o virtualenv existe
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}⚠️  Virtualenv não encontrado. Criando...${NC}"
    python3 -m venv venv
    echo -e "${GREEN}✅ Virtualenv criado!${NC}"
fi

# Ativar virtualenv
echo -e "${YELLOW}📦 Ativando virtualenv...${NC}"
source venv/bin/activate

# Instalar dependências
echo -e "${YELLOW}📥 Instalando dependências...${NC}"
pip install -q --upgrade pip
pip install -q -r requirements-auth.txt
echo -e "${GREEN}✅ Dependências instaladas!${NC}"
echo ""

# Criar diretório de logs
mkdir -p logs

# Função para matar processos nas portas
kill_port() {
    PORT=$1
    PID=$(lsof -ti:$PORT 2>/dev/null)
    if [ ! -z "$PID" ]; then
        echo -e "${YELLOW}⚠️  Porta $PORT em uso (PID: $PID). Finalizando...${NC}"
        kill -9 $PID 2>/dev/null
        sleep 1
    fi
}

# Limpar portas
echo -e "${YELLOW}🧹 Limpando portas 8001, 8002, 8003...${NC}"
kill_port 8001
kill_port 8002
kill_port 8003
echo -e "${GREEN}✅ Portas liberadas!${NC}"
echo ""

# Iniciar Auth Service
echo "======================================================================"
echo -e "${GREEN}🚀 Iniciando AUTH SERVICE (porta 8001)...${NC}"
echo "======================================================================"
cd services/auth-service
python main.py > ../../logs/auth-service.log 2>&1 &
AUTH_PID=$!
echo -e "${GREEN}✅ Auth Service iniciado (PID: $AUTH_PID)${NC}"
cd ../..
sleep 3

# Verificar se Auth Service está rodando
if curl -s http://localhost:8001/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Auth Service está respondendo!${NC}"
else
    echo -e "${RED}❌ Auth Service não está respondendo!${NC}"
    echo -e "${YELLOW}   Verifique o log: logs/auth-service.log${NC}"
fi
echo ""

# Iniciar Survey Service
echo "======================================================================"
echo -e "${GREEN}🚀 Iniciando SURVEY SERVICE (porta 8002)...${NC}"
echo "======================================================================"
cd services/survey-service
python main_new.py > ../../logs/survey-service.log 2>&1 &
SURVEY_PID=$!
echo -e "${GREEN}✅ Survey Service iniciado (PID: $SURVEY_PID)${NC}"
cd ../..
sleep 3

# Verificar se Survey Service está rodando
if curl -s http://localhost:8002/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Survey Service está respondendo!${NC}"
else
    echo -e "${RED}❌ Survey Service não está respondendo!${NC}"
    echo -e "${YELLOW}   Verifique o log: logs/survey-service.log${NC}"
fi
echo ""

# Iniciar Response Service
echo "======================================================================"
echo -e "${GREEN}🚀 Iniciando RESPONSE SERVICE (porta 8003)...${NC}"
echo "======================================================================"
cd services/response-service
python main_new.py > ../../logs/response-service.log 2>&1 &
RESPONSE_PID=$!
echo -e "${GREEN}✅ Response Service iniciado (PID: $RESPONSE_PID)${NC}"
cd ../..
sleep 3

# Verificar se Response Service está rodando
if curl -s http://localhost:8003/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Response Service está respondendo!${NC}"
else
    echo -e "${RED}❌ Response Service não está respondendo!${NC}"
    echo -e "${YELLOW}   Verifique o log: logs/response-service.log${NC}"
fi
echo ""

# Resumo
echo "======================================================================"
echo -e "${GREEN}✅ TODOS OS SERVIÇOS INICIADOS!${NC}"
echo "======================================================================"
echo ""
echo "📍 Serviços rodando:"
echo "   • Auth Service:     http://localhost:8001"
echo "   • Survey Service:   http://localhost:8002"
echo "   • Response Service: http://localhost:8003"
echo ""
echo "📖 Documentação interativa (Swagger):"
echo "   • Auth Service:     http://localhost:8001/docs"
echo "   • Survey Service:   http://localhost:8002/docs"
echo "   • Response Service: http://localhost:8003/docs"
echo ""
echo "📊 Health Checks:"
echo "   • Auth Service:     http://localhost:8001/health"
echo "   • Survey Service:   http://localhost:8002/health"
echo "   • Response Service: http://localhost:8003/health"
echo ""
echo "📝 Logs salvos em:"
echo "   • logs/auth-service.log"
echo "   • logs/survey-service.log"
echo "   • logs/response-service.log"
echo ""
echo "🧪 Para testar o sistema, execute:"
echo "   python test_auth_system.py"
echo ""
echo "🛑 Para parar todos os serviços:"
echo "   ./stop_auth_services.sh"
echo "   ou pressione Ctrl+C"
echo ""
echo "======================================================================"

# Salvar PIDs
echo "$AUTH_PID" > logs/auth.pid
echo "$SURVEY_PID" > logs/survey.pid
echo "$RESPONSE_PID" > logs/response.pid

# Aguardar
echo -e "${YELLOW}Pressione Ctrl+C para parar todos os serviços...${NC}"
wait
