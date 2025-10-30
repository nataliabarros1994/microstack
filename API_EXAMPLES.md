# 🧪 MicroStack API - Exemplos de Uso

## 📍 URLs dos Serviços

| Serviço | URL Base | Documentação |
|---------|----------|--------------|
| Survey Service | http://localhost:8000 | http://localhost:8000/docs |
| Response Service | http://localhost:8003 | http://localhost:8003/docs |
| Auth Service | http://localhost:8002 | http://localhost:8002/docs |
| Frontend | http://localhost:3000 | - |

## 🚀 Quick Start

```bash
# 1. Iniciar todos os serviços
./start_microstack.sh

# 2. Executar testes
./test_api.sh
```

## 📊 Survey Service API

### 1. Criar Pesquisa

```bash
curl -X POST "http://localhost:8000/surveys?user_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Pesquisa de Satisfação",
    "description": "Avalie nosso serviço",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "Como você avalia nosso atendimento?",
        "options": ["Excelente", "Bom", "Regular", "Ruim"],
        "required": true
      },
      {
        "id": "q2",
        "type": "text",
        "question": "Deixe seus comentários",
        "required": false
      }
    ]
  }'
```

### 2. Listar Pesquisas

```bash
curl "http://localhost:8000/surveys?user_id=1"
```

### 3. Obter Pesquisa por ID

```bash
curl "http://localhost:8000/surveys/{SURVEY_ID}?user_id=1"
```

### 4. Publicar Pesquisa

```bash
curl -X PUT "http://localhost:8000/surveys/{SURVEY_ID}/publish?user_id=1"
```

### 5. Atualizar Pesquisa

```bash
curl -X PUT "http://localhost:8000/surveys/{SURVEY_ID}?user_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Novo Título",
    "description": "Nova descrição"
  }'
```

### 6. Deletar Pesquisa

```bash
curl -X DELETE "http://localhost:8000/surveys/{SURVEY_ID}?user_id=1"
```

### 7. Listar Templates

```bash
curl "http://localhost:8000/api/templates"
```

### 8. Obter Template por ID

```bash
curl "http://localhost:8000/api/templates/{TEMPLATE_ID}"
```

## 📝 Response Service API

### 1. Submeter Resposta

```bash
curl -X POST "http://localhost:8003/api/responses" \
  -H "Content-Type: application/json" \
  -d '{
    "survey_id": "{SURVEY_ID}",
    "respondent_email": "user@example.com",
    "answers": [
      {
        "question_id": "q1",
        "answer": "Excelente"
      },
      {
        "question_id": "q2",
        "answer": "Ótimo serviço!"
      }
    ]
  }'
```

### 2. Obter Analytics de uma Pesquisa

```bash
curl "http://localhost:8003/api/surveys/{SURVEY_ID}/analytics"
```

### 3. Exportar Respostas (CSV)

```bash
curl "http://localhost:8003/api/responses/export/{SURVEY_ID}" \
  -o respostas.csv
```

### 4. Listar Respostas de uma Pesquisa

```bash
curl "http://localhost:8003/api/responses?survey_id={SURVEY_ID}"
```

## 🔐 Auth Service API

### 1. Registrar Usuário

```bash
curl -X POST "http://localhost:8002/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "senha123",
    "name": "João Silva"
  }'
```

### 2. Login

```bash
curl -X POST "http://localhost:8002/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "senha123"
  }'
```

### 3. Verificar Token

```bash
curl "http://localhost:8002/api/auth/verify" \
  -H "Authorization: Bearer {TOKEN}"
```

## 🎯 Exemplos Práticos

### Criar e Responder uma Pesquisa Completa

```bash
# 1. Criar pesquisa
SURVEY_JSON=$(curl -s -X POST "http://localhost:8000/surveys?user_id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "NPS - Net Promoter Score",
    "description": "Avalie sua experiência",
    "questions": [
      {
        "id": "q1",
        "type": "multiple_choice",
        "question": "De 0 a 10, qual a probabilidade de você recomendar?",
        "options": ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
        "required": true
      }
    ]
  }')

# 2. Extrair ID da pesquisa
SURVEY_ID=$(echo $SURVEY_JSON | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")

# 3. Publicar pesquisa
curl -X PUT "http://localhost:8000/surveys/$SURVEY_ID/publish?user_id=1"

# 4. Submeter resposta
curl -X POST "http://localhost:8003/api/responses" \
  -H "Content-Type: application/json" \
  -d "{
    \"survey_id\": \"$SURVEY_ID\",
    \"respondent_email\": \"cliente@example.com\",
    \"answers\": [
      {
        \"question_id\": \"q1\",
        \"answer\": \"9\"
      }
    ]
  }"

# 5. Ver analytics
curl "http://localhost:8003/api/surveys/$SURVEY_ID/analytics"
```

## 🛠️ Tipos de Perguntas Suportados

| Tipo | Descrição | Exemplo |
|------|-----------|---------|
| `multiple_choice` | Múltipla escolha | "Qual sua preferência?" |
| `text` | Texto livre | "Deixe seus comentários" |
| `rating` | Avaliação numérica | "Avalie de 1 a 5" |
| `yes_no` | Sim/Não | "Você recomendaria?" |

## 📈 Health Checks

```bash
# Survey Service
curl http://localhost:8000/health

# Response Service
curl http://localhost:8003/health

# Auth Service
curl http://localhost:8002/health
```

## 🐛 Troubleshooting

### Serviço não responde
```bash
# Verificar se está rodando
ps aux | grep uvicorn

# Reiniciar serviços
./stop_services.sh
./start_microstack.sh
```

### Ver logs
```bash
tail -f logs/survey-service.log
tail -f logs/response-service.log
```

---

**Nota:** Todos os exemplos usam `user_id=1` para testes. Em produção, use autenticação adequada.
