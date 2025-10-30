#!/bin/bash

echo "🧪 Script de Teste - MicroStack API"
echo "===================================="
echo ""

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Testar saúde dos serviços
echo -e "${BLUE}📊 1. Testando Survey Service...${NC}"
curl -s http://localhost:8000/health | python3 -m json.tool
echo ""

echo -e "${BLUE}📝 2. Testando Response Service...${NC}"
curl -s http://localhost:8003/health | python3 -m json.tool
echo ""

# 2. Criar uma pesquisa de teste
echo -e "${YELLOW}📋 3. Criando pesquisa de teste...${NC}"
SURVEY_RESPONSE=$(curl -s -X POST "http://localhost:8000/surveys?user_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Pesquisa de Satisfação do Produto",
    "description": "Nos ajude a melhorar nosso produto",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "Qual sua satisfação geral com o produto?",
        "options": ["Muito Satisfeito", "Satisfeito", "Neutro", "Insatisfeito", "Muito Insatisfeito"],
        "required": true
      },
      {
        "id": "q2",
        "type": "multiple_choice", 
        "question": "Você recomendaria para amigos?",
        "options": ["Sim, definitivamente", "Provavelmente sim", "Talvez", "Provavelmente não", "Não"],
        "required": true
      },
      {
        "id": "q3",
        "type": "text", 
        "question": "O que você mais gosta no produto?",
        "required": false
      }
    ]
  }')

echo "$SURVEY_RESPONSE" | python3 -m json.tool
SURVEY_ID=$(echo "$SURVEY_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null)
echo ""

# 3. Listar pesquisas
echo -e "${YELLOW}📋 4. Listando todas as pesquisas...${NC}"
curl -s "http://localhost:8000/surveys?user_id=1" | python3 -m json.tool
echo ""

# 4. Obter detalhes da pesquisa
if [ ! -z "$SURVEY_ID" ]; then
    echo -e "${YELLOW}🔍 5. Detalhes da pesquisa criada (ID: $SURVEY_ID)...${NC}"
    curl -s "http://localhost:8000/surveys/$SURVEY_ID?user_id=1" | python3 -m json.tool
    echo ""
    
    echo -e "${GREEN}✅ Pesquisa criada com sucesso!${NC}"
    echo -e "${GREEN}🌐 URL Pública: http://localhost:3000/survey/$SURVEY_ID${NC}"
else
    echo -e "${YELLOW}⚠️  Não foi possível extrair o ID da pesquisa${NC}"
fi

echo ""
echo "===================================="
echo "✅ Testes concluídos!"
echo "===================================="
