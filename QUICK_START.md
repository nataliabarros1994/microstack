# MicroStack - Guia de Início Rápido ⚡

**Coloque o MicroStack rodando em 5 minutos!**

---

## 🚀 Setup Automático

### 1. Execute o script de setup

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Este script vai:
- ✅ Criar arquivos .env
- ✅ Instalar dependências do shared, api-gateway e web-admin
- ✅ Gerar modelos Pydantic
- ✅ Criar virtualenv Python

### 2. Inicie os serviços

```bash
cd infrastructure/docker
docker-compose -f docker-compose.dev.yml up
```

**Aguarde todos os serviços subirem** (pode levar 1-2 minutos na primeira vez)

### 3. Verifique se está tudo rodando

```bash
# Health check do API Gateway
curl http://localhost:3000/health

# Deve retornar:
# {"status":"healthy","timestamp":"...","service":"api-gateway","version":"0.1.0"}
```

---

## 🌐 Endpoints Disponíveis

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **API Gateway** | http://localhost:3000 | Ponto de entrada principal |
| **Auth Service** | http://localhost:8000 | Microserviço de autenticação |
| **Web Admin** | http://localhost:3001 | Painel administrativo (Next.js) |
| **RabbitMQ UI** | http://localhost:15672 | Interface do RabbitMQ (admin/admin) |

---

## 🧪 Teste Rápido da API

### 1. Registrar novo usuário

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@microstack.dev",
    "password": "Admin123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

**Resposta esperada**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 1800
}
```

### 2. Fazer login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@microstack.dev",
    "password": "Admin123!"
  }'
```

### 3. Acessar rota protegida

```bash
# Copie o access_token da resposta anterior
TOKEN="seu_token_aqui"

curl http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📱 Estrutura do Projeto

```
microstack/
├── 📄 README.md               ← Documentação principal
├── 📄 ARCHITECTURE.md         ← Arquitetura detalhada
├── 📄 BEST_PRACTICES.md       ← Melhores práticas
├── 📄 FAQ.md                  ← Respostas para suas perguntas
├── 📄 QUICK_START.md          ← Este arquivo
│
├── 📁 shared/                 ← Tipos compartilhados
│   ├── schemas/              ← Zod schemas (fonte única)
│   └── scripts/              ← Gerador Pydantic
│
├── 📁 services/               ← Microserviços Python
│   ├── auth-service/         ← ✅ Implementado
│   ├── user-service/         ← 🔜 A implementar
│   ├── payment-service/      ← 🔜 A implementar
│   └── shared/               ← Models Pydantic (gerados)
│
├── 📁 api-gateway/            ← ✅ Implementado
│   └── src/
│       ├── middleware/       ← Auth, rate limiting
│       └── routes/
│
├── 📁 web-admin/              ← ✅ T3 Stack configurado
│   └── src/
│       ├── app/              ← Next.js pages
│       ├── server/api/       ← tRPC routers
│       └── services/         ← API clients
│
├── 📁 mobile-app/             ← 🔜 A implementar
│
├── 📁 infrastructure/         ← Docker & Kubernetes
│   └── docker/
│       ├── docker-compose.dev.yml  ← ✅ Configurado
│       └── Dockerfiles/
│
└── 📁 scripts/                ← Automação
    └── setup.sh              ← ✅ Script de setup
```

---

## 🛠 Comandos Úteis

### Docker Compose

```bash
# Iniciar todos os serviços
docker-compose -f infrastructure/docker/docker-compose.dev.yml up

# Iniciar em background
docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d

# Ver logs
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f

# Ver logs de um serviço específico
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f auth-service

# Parar tudo
docker-compose -f infrastructure/docker/docker-compose.dev.yml down

# Rebuild
docker-compose -f infrastructure/docker/docker-compose.dev.yml build

# Restart de um serviço
docker-compose -f infrastructure/docker/docker-compose.dev.yml restart auth-service
```

### Desenvolvimento Local (sem Docker)

#### Auth Service (Python)
```bash
cd services/auth-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

#### API Gateway (Node.js)
```bash
cd api-gateway
npm install
cp .env.example .env
npm run dev
```

#### Web Admin (Next.js)
```bash
cd web-admin
npm install
cp .env.example .env
npm run dev
```

### Shared Library

```bash
cd shared

# Instalar dependências
npm install

# Gerar Pydantic models
npm run generate:pydantic

# Build TypeScript
npm run build

# Watch mode
npm run dev
```

---

## 🐛 Troubleshooting

### Problema: "Port already in use"

**Solução**: Matar processo usando a porta
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Problema: "Database connection error"

**Solução**: Verificar se PostgreSQL está rodando
```bash
docker-compose -f infrastructure/docker/docker-compose.dev.yml ps
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs postgres-auth
```

### Problema: "Module not found: @microstack/shared"

**Solução**: Buildar o shared package
```bash
cd shared
npm install
npm run build
```

### Problema: Docker Compose não sobe

**Solução**: Verificar logs e rebuild
```bash
docker-compose -f infrastructure/docker/docker-compose.dev.yml down -v
docker-compose -f infrastructure/docker/docker-compose.dev.yml build --no-cache
docker-compose -f infrastructure/docker/docker-compose.dev.yml up
```

---

## 📊 Verificando se Tudo Está OK

### 1. Health Checks

```bash
# API Gateway
curl http://localhost:3000/health

# Auth Service
curl http://localhost:8000/health

# Web Admin (abrir no browser)
open http://localhost:3001
```

### 2. Verificar containers

```bash
docker ps
```

Deve mostrar:
- ✅ microstack-api-gateway
- ✅ microstack-auth-service
- ✅ microstack-web-admin
- ✅ microstack-postgres-auth
- ✅ microstack-redis
- ✅ microstack-rabbitmq

### 3. Verificar logs

```bash
# Ver logs de todos os serviços
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs

# Não deve ter erros críticos
```

---

## 🎨 Próximos Passos

### 1. Implementar User Service (30 min)

Copie a estrutura do Auth Service e adapte para CRUD de usuários.

### 2. Implementar Payment Service (1 hora)

Adicione integração com Stripe/PayPal.

### 3. Adicionar Testes (2 horas)

```bash
# Python
cd services/auth-service
pytest

# TypeScript
cd api-gateway
npm test
```

### 4. Configurar CI/CD (1 hora)

Criar `.github/workflows/ci.yml` baseado no exemplo no FAQ.md

### 5. Implementar Mobile App (1 dia)

```bash
cd mobile-app
npx create-expo-app@latest . --template blank-typescript
npm install
npm start
```

### 6. Deploy em Produção (Quando pronto)

```bash
# Kubernetes
kubectl apply -f infrastructure/k8s/

# Ou Fly.io / Railway / Vercel
```

---

## 📚 Documentação Completa

- **[README.md](./README.md)** - Documentação principal
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Decisões arquiteturais
- **[BEST_PRACTICES.md](./BEST_PRACTICES.md)** - Padrões de código
- **[FAQ.md](./FAQ.md)** - Respostas para todas as suas perguntas

---

## 💡 Dicas

### Desenvolvimento Eficiente

1. **Use hot reload**: Todos os serviços suportam hot reload
2. **Logs estruturados**: Logs em JSON para fácil parsing
3. **Type-safe**: Zod valida na entrada, elimina bugs
4. **Git hooks**: Use Husky para lint antes de commit

### Performance

1. **Cache Redis**: Use para queries frequentes
2. **Índices DB**: Adicione índices em colunas de busca
3. **Paginação**: Sempre pagine listas grandes
4. **CDN**: Use para assets estáticos

### Segurança

1. **Variáveis de ambiente**: Nunca commite secrets
2. **Rate limiting**: Protege contra abuso
3. **CORS**: Configure origins permitidas
4. **JWT**: Expire tokens em 30 min

---

## 🎉 Parabéns!

Você tem agora um **SaaS de microserviços completo** rodando com:

- ✅ Tipagem compartilhada TypeScript ↔ Python
- ✅ Autenticação JWT unificada
- ✅ API Gateway com rate limiting
- ✅ tRPC integrado com microserviços
- ✅ Docker Compose para desenvolvimento
- ✅ Estrutura escalável e production-ready

---

## 🤝 Suporte

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/microstack/issues)
- **Docs**: Ver README.md e ARCHITECTURE.md
- **Email**: support@microstack.dev

---

**Happy Coding!** 🚀
