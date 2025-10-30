# 🔐 MicroStack Auth System - Sistema Completo de Autenticação

Sistema de autenticação JWT completo com três microsserviços integrados.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Arquitetura](#arquitetura)
- [Instalação](#instalação)
- [Inicialização](#inicialização)
- [Testes](#testes)
- [Endpoints](#endpoints)
- [Exemplos de Uso](#exemplos-de-uso)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

Este sistema implementa autenticação JWT com três microsserviços:

1. **Auth Service** (porta 8001) - Gerenciamento de usuários e autenticação
2. **Survey Service** (porta 8002) - Gerenciamento de pesquisas (requer autenticação)
3. **Response Service** (porta 8003) - Gerenciamento de respostas

### Características

✅ Autenticação JWT completa
✅ OAuth2PasswordBearer
✅ Hash de senhas com bcrypt
✅ Comunicação inter-serviços
✅ Validação de dados com Pydantic
✅ CORS configurado
✅ Health checks
✅ Documentação automática (Swagger)
✅ Logs estruturados

---

## 🏗️ Arquitetura

```
┌─────────────────┐
│  Cliente/App    │
└────────┬────────┘
         │
         ├──────────────────────────────────┐
         │                                  │
    ┌────▼────┐                        ┌───▼────┐
    │  Auth   │                        │Survey  │
    │ Service │◄───────────────────────│Service │
    │  :8001  │   Verifica Token       │ :8002  │
    └─────────┘                        └────────┘
         ▲                                  │
         │                             ┌────▼─────┐
         │                             │Response  │
         └─────────────────────────────│ Service  │
               Verifica Token          │  :8003   │
                                       └──────────┘
```

### Fluxo de Autenticação

1. **Registro**: Cliente → Auth Service → Cria usuário
2. **Login**: Cliente → Auth Service → Retorna JWT token
3. **Acesso Protegido**: Cliente → Survey/Response Service → Verifica token com Auth Service

---

## 📦 Instalação

### Pré-requisitos

- Python 3.8+
- pip
- virtualenv (opcional)

### Passo 1: Clonar/Navegar para o projeto

```bash
cd /home/nataliabarros1994/Downloads/MicroStack
```

### Passo 2: Criar ambiente virtual (recomendado)

```bash
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

### Passo 3: Instalar dependências

```bash
pip install -r requirements-auth.txt
```

---

## 🚀 Inicialização

### Opção 1: Script Automático (Recomendado)

```bash
# Dar permissão de execução
chmod +x start_auth_services.sh stop_auth_services.sh

# Iniciar todos os serviços
./start_auth_services.sh
```

O script irá:
- Limpar portas em uso
- Iniciar os 3 serviços
- Verificar health de cada um
- Exibir URLs de acesso

### Opção 2: Manual (Terminal Separado para cada serviço)

**Terminal 1 - Auth Service:**
```bash
cd services/auth-service
python main.py
```

**Terminal 2 - Survey Service:**
```bash
cd services/survey-service
python main_new.py
```

**Terminal 3 - Response Service:**
```bash
cd services/response-service
python main_new.py
```

### Parar Serviços

```bash
./stop_auth_services.sh
```

ou `Ctrl+C` em cada terminal.

---

## 🧪 Testes

### Teste Automático Completo

```bash
python test_auth_system.py
```

Este script testa:
- Health checks de todos os serviços
- Registro de usuário
- Login e obtenção de token
- Verificação de token
- Criação de pesquisa
- Submissão de resposta
- Analytics

### Teste Manual (curl)

**1. Verificar health dos serviços:**

```bash
curl http://localhost:8001/health
curl http://localhost:8002/health
curl http://localhost:8003/health
```

**2. Registrar usuário:**

```bash
curl -X POST http://localhost:8001/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "joao",
    "email": "joao@example.com",
    "password": "senha123",
    "full_name": "João Silva"
  }'
```

**3. Fazer login:**

```bash
curl -X POST http://localhost:8001/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"
```

Salve o token retornado:

```bash
TOKEN="<seu_token_aqui>"
```

**4. Testar autenticação no Survey Service:**

```bash
curl http://localhost:8002/test-auth \
  -H "Authorization: Bearer $TOKEN"
```

**5. Criar pesquisa:**

```bash
curl -X POST http://localhost:8002/surveys \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Pesquisa de Satisfação",
    "description": "Avalie nosso serviço",
    "questions": [
      {
        "question_text": "Como você avalia?",
        "question_type": "multiple_choice",
        "options": ["Excelente", "Bom", "Regular"],
        "required": true
      }
    ]
  }'
```

---

## 📚 Endpoints

### Auth Service (porta 8001)

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/` | Status do serviço | Não |
| GET | `/health` | Health check | Não |
| POST | `/register` | Registrar usuário | Não |
| POST | `/login` | Login (OAuth2) | Não |
| POST | `/verify-token` | Verificar token | Não |
| GET | `/users/me` | Dados do usuário | Sim |
| GET | `/users` | Listar usuários | Sim |

### Survey Service (porta 8002)

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/` | Status do serviço | Não |
| GET | `/health` | Health check | Não |
| GET | `/test-auth` | Testar autenticação | Sim |
| POST | `/surveys` | Criar pesquisa | Sim |
| GET | `/surveys` | Listar pesquisas | Sim |
| GET | `/surveys/{id}` | Obter pesquisa | Sim |
| DELETE | `/surveys/{id}` | Deletar pesquisa | Sim |

### Response Service (porta 8003)

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/` | Status do serviço | Não |
| GET | `/health` | Health check | Não |
| GET | `/test-auth` | Testar autenticação | Sim |
| POST | `/responses` | Submeter resposta | Não |
| GET | `/responses/survey/{id}` | Obter respostas | Sim |
| GET | `/analytics/survey/{id}` | Analytics | Sim |

---

## 💡 Exemplos de Uso

### Exemplo 1: Fluxo Completo de Autenticação

```python
import requests

# 1. Registrar
response = requests.post(
    "http://localhost:8001/register",
    json={
        "username": "maria",
        "email": "maria@example.com",
        "password": "senha123",
        "full_name": "Maria Santos"
    }
)
print(response.json())

# 2. Login
response = requests.post(
    "http://localhost:8001/login",
    data={"username": "maria", "password": "senha123"}
)
token = response.json()["access_token"]
print(f"Token: {token}")

# 3. Acessar recurso protegido
headers = {"Authorization": f"Bearer {token}"}
response = requests.get(
    "http://localhost:8001/users/me",
    headers=headers
)
print(response.json())
```

### Exemplo 2: Criar Pesquisa e Receber Respostas

```python
import requests

# Login
response = requests.post(
    "http://localhost:8001/login",
    data={"username": "admin", "password": "admin123"}
)
token = response.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# Criar pesquisa
survey_data = {
    "title": "NPS - Net Promoter Score",
    "description": "Você recomendaria nosso produto?",
    "questions": [
        {
            "question_text": "De 0 a 10, quanto você recomendaria?",
            "question_type": "rating",
            "required": True
        }
    ]
}
response = requests.post(
    "http://localhost:8002/surveys",
    json=survey_data,
    headers=headers
)
survey_id = response.json()["id"]
print(f"Pesquisa criada: ID {survey_id}")

# Submeter resposta (público - sem autenticação)
response_data = {
    "survey_id": survey_id,
    "respondent_email": "cliente@example.com",
    "answers": [
        {"question_id": 1, "answer_text": "10"}
    ]
}
response = requests.post(
    "http://localhost:8003/responses",
    json=response_data
)
print(response.json())

# Ver analytics (requer autenticação)
response = requests.get(
    f"http://localhost:8003/analytics/survey/{survey_id}",
    headers=headers
)
print(response.json())
```

### Exemplo 3: Integração com Frontend (JavaScript)

```javascript
// Login
const login = async (username, password) => {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  const response = await fetch('http://localhost:8001/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: formData
  });

  const data = await response.json();
  localStorage.setItem('token', data.access_token);
  return data;
};

// Criar pesquisa
const createSurvey = async (surveyData) => {
  const token = localStorage.getItem('token');

  const response = await fetch('http://localhost:8002/surveys', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(surveyData)
  });

  return await response.json();
};

// Uso
login('admin', 'admin123').then(data => {
  console.log('Login successful:', data);

  createSurvey({
    title: 'Minha Pesquisa',
    description: 'Teste',
    questions: [...]
  }).then(survey => {
    console.log('Survey created:', survey);
  });
});
```

---

## 🔧 Configuração

### Variáveis de Ambiente

**Auth Service (.env):**
```bash
PORT=8001
JWT_SECRET=dev-secret-key-change-in-production-microstack-2024
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

**Survey Service (.env):**
```bash
PORT=8002
AUTH_SERVICE_URL=http://localhost:8001
```

**Response Service (.env):**
```bash
PORT=8003
AUTH_SERVICE_URL=http://localhost:8001
```

### Usuário de Teste Padrão

Ao iniciar o Auth Service, um usuário de teste é criado automaticamente:

- **Username**: `admin`
- **Password**: `admin123`
- **Email**: `admin@microstack.com`

---

## 🐛 Troubleshooting

### Problema: Porta já em uso

```bash
ERROR: [Errno 98] Address already in use
```

**Solução:**
```bash
./stop_auth_services.sh
# ou
lsof -ti:8001 | xargs kill -9
lsof -ti:8002 | xargs kill -9
lsof -ti:8003 | xargs kill -9
```

### Problema: Auth Service não está acessível

```bash
❌ Cannot connect to Auth Service
```

**Solução:**
1. Verifique se o Auth Service está rodando:
   ```bash
   curl http://localhost:8001/health
   ```

2. Verifique os logs:
   ```bash
   cat logs/auth-service.log
   ```

3. Reinicie o serviço:
   ```bash
   cd services/auth-service
   python main.py
   ```

### Problema: Token inválido

```bash
401 Unauthorized: Token inválido
```

**Solução:**
1. Obtenha um novo token fazendo login novamente
2. Verifique se o token está sendo enviado corretamente no header:
   ```
   Authorization: Bearer <token>
   ```

### Problema: Dependências não instaladas

```bash
ModuleNotFoundError: No module named 'fastapi'
```

**Solução:**
```bash
pip install -r requirements-auth.txt
```

---

## 📖 Documentação Interativa (Swagger)

Cada serviço tem documentação interativa disponível:

- **Auth Service**: http://localhost:8001/docs
- **Survey Service**: http://localhost:8002/docs
- **Response Service**: http://localhost:8003/docs

Você pode testar todos os endpoints diretamente pelo navegador!

---

## 🔒 Segurança

### Produção

Para ambiente de produção, você DEVE:

1. **Trocar o JWT_SECRET** por uma chave forte:
   ```bash
   # Gerar uma chave segura
   openssl rand -hex 32
   ```

2. **Usar HTTPS** em vez de HTTP

3. **Configurar CORS** para domínios específicos:
   ```python
   allow_origins=["https://seu-dominio.com"]
   ```

4. **Usar banco de dados real** (PostgreSQL) em vez de memória

5. **Implementar rate limiting**

6. **Adicionar logging e monitoramento**

---

## 📝 Logs

Os logs são salvos automaticamente em:

- `logs/auth-service.log`
- `logs/survey-service.log`
- `logs/response-service.log`

Para ver logs em tempo real:

```bash
tail -f logs/auth-service.log
```

---

## 🎓 Próximos Passos

### Melhorias Sugeridas

1. **Persistência de Dados**
   - Migrar de in-memory para PostgreSQL
   - Implementar migrations com Alembic

2. **Refresh Tokens**
   - Adicionar refresh token para segurança extra

3. **Rate Limiting**
   - Prevenir abuso de APIs

4. **Cache com Redis**
   - Cachear verificação de tokens

5. **Email Verification**
   - Verificar email no registro

6. **Password Reset**
   - Implementar recuperação de senha

7. **2FA (Two-Factor Authentication)**
   - Adicionar autenticação de dois fatores

---

## 👥 Suporte

Para problemas ou dúvidas:

1. Verifique a seção [Troubleshooting](#troubleshooting)
2. Consulte os logs dos serviços
3. Use a documentação Swagger interativa

---

## 📄 Licença

Este projeto faz parte do MicroStack Platform.

---

**Desenvolvido com ❤️ para a MicroStack Platform**
