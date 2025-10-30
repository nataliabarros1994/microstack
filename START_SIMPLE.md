# Início Rápido - Modo Simples (Sem Docker)

Devido a conflitos de porta com outros containers, vamos iniciar os serviços localmente primeiro.

## 1. Iniciar PostgreSQL (só para Auth Service)

Você pode usar o PostgreSQL existente. Execute:

```sql
CREATE DATABASE microstack_auth;
```

## 2. Iniciar Auth Service (Python)

```bash
cd services/auth-service

# Atualizar o .env com a URL correta do seu PostgreSQL
echo "DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/microstack_auth" > .env
echo "JWT_SECRET=dev-secret-key" >> .env
echo "ENVIRONMENT=development" >> .env
echo "PORT=8000" >> .env

# Criar virtualenv e instalar dependências
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Iniciar o serviço
uvicorn main:app --reload --port 8000
```

## 3. Testar o Auth Service

Em outro terminal:

```bash
# Registrar usuário
curl -X POST http://localhost:8000/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "Admin123!",
    "name": "Admin",
    "role": "admin",
    "is_active": true
  }'

# Login
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "Admin123!"
  }'
```

## 4. Iniciar API Gateway (opcional)

```bash
cd api-gateway

# Atualizar .env
echo "PORT=3000" > .env
echo "JWT_SECRET=dev-secret-key" >> .env
echo "AUTH_SERVICE_URL=http://localhost:8000" >> .env

# Iniciar
npm run dev
```

## Portas Usadas

- **8000**: Auth Service (Python/FastAPI)
- **3000**: API Gateway (Node.js)
- **5432**: PostgreSQL (já existente)

## Próximos Passos

1. Testar a autenticação
2. Adicionar User Service e Payment Service
3. Integrar com Web Admin (Next.js)
4. Quando estiver funcionando, configurar Docker com portas alternativas

## Documentação Completa

- [README.md](./README.md) - Visão geral
- [QUICK_START.md](./QUICK_START.md) - Guia rápido
- [FAQ.md](./FAQ.md) - Perguntas e respostas
