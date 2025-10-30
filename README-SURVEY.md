# MicroStack - Survey SaaS Platform

Sistema completo de gerenciamento de surveys com microserviços, inspirado no SaberFeedback.

## 🏗️ Arquitetura

```
MicroStack/
├── services/
│   ├── survey-service/      # Gerenciamento de surveys (porta 8001)
│   ├── response-service/    # Gerenciamento de respostas (porta 8002)
│   └── auth-service/        # Autenticação (porta 8000)
├── web-app/                 # Frontend público (porta 3000)
├── web-admin/               # Admin dashboard (porta 3001)
└── infrastructure/          # Docker configs
```

## 🚀 Quick Start

### 1. Setup Inicial

```bash
# Executar setup completo
./setup.sh

# OU setup-complete.sh (inclui Docker)
./setup-complete.sh
```

### 2. Inicializar Bancos de Dados SQLite

```bash
./init_sqlite.sh
```

### 3. Iniciar Todos os Serviços

```bash
./start_services.sh
```

### 4. Parar Todos os Serviços

```bash
./stop_services.sh

# OU pressione Ctrl+C no terminal do start_services.sh
```

## 📍 URLs de Acesso

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **Frontend** | http://localhost:3000 | Interface pública |
| **Admin** | http://localhost:3001 | Dashboard administrativo |
| **Survey API** | http://localhost:8001/docs | API de surveys (Swagger) |
| **Response API** | http://localhost:8002/docs | API de respostas (Swagger) |
| **Auth API** | http://localhost:8000/docs | API de autenticação (Swagger) |

## 🗄️ Banco de Dados

O projeto usa **SQLite** por padrão (sem necessidade de PostgreSQL):

- `services/survey-service/survey_service.db`
- `services/response-service/response_service.db`

### Migração para PostgreSQL (Opcional)

Se preferir usar PostgreSQL:

1. Inicie o container:
```bash
cd infrastructure/docker
docker-compose -f docker-compose.dev.yml up -d postgres
```

2. Configure as variáveis de ambiente:
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/survey_service"
```

## 📦 Estrutura de Serviços

### Survey Service (porta 8001)

Gerenciamento de surveys e templates.

**Endpoints principais:**
- `GET /api/templates` - Listar templates
- `POST /api/surveys` - Criar survey
- `GET /api/surveys/{id}` - Obter survey
- `PUT /api/surveys/{id}/publish` - Publicar survey

### Response Service (porta 8002)

Gerenciamento de respostas e analytics.

**Endpoints principais:**
- `POST /api/responses` - Submeter resposta
- `GET /api/surveys/{id}/analytics` - Obter analytics
- `GET /api/responses/export/{survey_id}` - Exportar CSV

## 🎨 Frontend

### Web App (Público)

Interface para responder surveys.

```bash
cd web-app
npm run dev
```

### Web Admin (Administrativo)

Dashboard completo com design SaberFeedback.

**Páginas:**
- `/` - Login
- `/dashboard` - Dashboard principal
- `/surveys` - Lista de surveys
- `/surveys/builder` - Construtor de surveys
- `/surveys/[id]/analytics` - Analytics detalhados
- `/templates` - Templates de surveys
- `/analytics` - Analytics geral

```bash
cd web-admin
npm run dev
```

## 🛠️ Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `setup.sh` | Setup inicial do projeto |
| `setup-complete.sh` | Setup completo (com Docker) |
| `init_sqlite.sh` | Inicializar bancos SQLite |
| `start_services.sh` | Iniciar todos os serviços |
| `stop_services.sh` | Parar todos os serviços |
| `fix_databases.py` | Migrar PostgreSQL → SQLite |

## 📊 Logs

Logs são salvos em `logs/`:

```bash
# Ver logs em tempo real
tail -f logs/survey-service.log
tail -f logs/response-service.log
tail -f logs/web-app.log
```

## 🔧 Desenvolvimento

### Iniciar serviço individual

```bash
# Survey Service
cd services/survey-service
uvicorn main:app --reload --port 8001

# Response Service
cd services/response-service
uvicorn main:app --reload --port 8002

# Frontend
cd web-app
npm run dev
```

### Dependências Python

```bash
# Ativar virtual environment
source venv/bin/activate

# Instalar dependências de um serviço
cd services/survey-service
pip install -r requirements.txt
```

### Dependências Node.js

```bash
# web-app
cd web-app
npm install

# web-admin
cd web-admin
npm install
```

## 🎨 Design System

O projeto usa o design system inspirado no **SaberFeedback**:

**Cores:**
- Primary: `#7c3aed` (Purple)
- Secondary: `#f59e0b` (Amber)
- Success: `#10b981` (Green)
- Error: `#ef4444` (Red)

**Classes CSS:**
- `.btn-primary` - Botão roxo
- `.btn-secondary` - Botão âmbar
- `.btn-outline` - Botão com borda
- `.card` - Card branco com sombra
- `.stat-card` - Card de estatística
- `.form-input` - Input estilizado
- `.nav-item` - Item de navegação

## 📝 Templates Disponíveis

1. **Customer Satisfaction** - 5 perguntas, 2 min
2. **Employee Engagement** - 8 perguntas, 3 min
3. **Net Promoter Score (NPS)** - 3 perguntas, 1 min
4. **Market Research** - 10 perguntas, 5 min
5. **Event Feedback** - 6 perguntas, 2 min
6. **Product Feedback** - 7 perguntas, 4 min

## 🐛 Troubleshooting

### Porta já em uso

```bash
# Parar processos na porta 8001
lsof -ti:8001 | xargs kill -9

# OU usar o script
./stop_services.sh
```

### Erro de módulo não encontrado

```bash
# Reinstalar dependências
source venv/bin/activate
cd services/survey-service
pip install -r requirements.txt
```

### Frontend não inicia

```bash
# Reinstalar node_modules
cd web-app
rm -rf node_modules package-lock.json
npm install
```

## 📚 Tecnologias

**Backend:**
- FastAPI 0.104+
- SQLAlchemy 2.0+
- Pydantic 2.0+
- Uvicorn 0.24+

**Frontend:**
- Next.js 14/15
- React 18/19
- Tailwind CSS 3/4
- Lucide React (ícones)
- Axios

**Database:**
- SQLite (padrão)
- PostgreSQL (opcional)

## 📄 Licença

MIT

---

Desenvolvido com ❤️ usando FastAPI e Next.js
