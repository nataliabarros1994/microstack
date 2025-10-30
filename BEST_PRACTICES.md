# MicroStack - Melhores Práticas

Este documento contém as melhores práticas recomendadas para desenvolvimento no MicroStack.

---

## 📋 Índice

1. [Tipagem e Validação](#tipagem-e-validação)
2. [Arquitetura de Microserviços](#arquitetura-de-microserviços)
3. [Segurança](#segurança)
4. [Performance](#performance)
5. [Testes](#testes)
6. [DevOps](#devops)
7. [Monitoramento](#monitoramento)

---

## 🔤 Tipagem e Validação

### ✅ DO: Use Zod como fonte única da verdade

```typescript
// shared/schemas/product.schema.ts
export const productSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100),
  price: z.number().positive(),
  createdAt: z.date(),
});

export type Product = z.infer<typeof productSchema>;
```

Depois rode:
```bash
cd shared
npm run generate:pydantic
```

### ❌ DON'T: Duplicar definições de tipos

```typescript
// ❌ Não faça isso
interface Product {
  id: string;
  name: string;
  price: number;
}

// ✅ Use inferência de Zod
type Product = z.infer<typeof productSchema>;
```

### ✅ DO: Valide dados na entrada

```typescript
// web-admin/src/server/api/routers/product.ts
export const productRouter = createTRPCRouter({
  create: protectedProcedure
    .input(productCreateSchema)  // ✅ Validação automática
    .mutation(async ({ input }) => {
      // input já está validado!
    }),
});
```

```python
# services/product-service/main.py
@app.post("/products", response_model=Product)
async def create_product(product: ProductCreate):  # ✅ Validação Pydantic
    # product já está validado!
```

---

## 🏗 Arquitetura de Microserviços

### ✅ DO: Um banco de dados por serviço

```yaml
# ✅ Correto
services:
  auth-service:
    environment:
      DATABASE_URL: postgresql://...@postgres-auth/microstack_auth

  user-service:
    environment:
      DATABASE_URL: postgresql://...@postgres-user/microstack_user
```

**Por quê?**
- Isolamento de dados
- Escalabilidade independente
- Mudanças de schema não afetam outros serviços

### ✅ DO: Comunicação assíncrona para operações não críticas

```python
# services/user-service/main.py
@app.post("/users")
async def create_user(user: UserCreate):
    # 1. Criar usuário (síncrono)
    db_user = await user_repo.create(user)

    # 2. Enviar email de boas-vindas (assíncrono via RabbitMQ)
    await event_bus.publish("user.created", {
        "user_id": str(db_user.id),
        "email": db_user.email,
    })

    return db_user
```

### ✅ DO: Use API Gateway para cross-cutting concerns

```typescript
// api-gateway/src/index.ts
// ✅ Autenticação centralizada
app.use('/api/*', authMiddleware);

// ✅ Rate limiting centralizado
app.use(rateLimitMiddleware);

// ✅ Logging centralizado
app.use(loggingMiddleware);
```

### ❌ DON'T: Chamadas diretas entre microserviços

```python
# ❌ Não faça chamadas diretas
async def create_order(order_data):
    # Chamada direta para user-service
    user = requests.get(f"{USER_SERVICE_URL}/users/{user_id}")

# ✅ Use eventos ou passe dados necessários
async def create_order(order_data):
    # Dados já vêm do API Gateway com user_id nos headers
    user_id = request.headers.get("X-User-Id")
```

---

## 🔒 Segurança

### ✅ DO: Valide JWT em todas as rotas protegidas

```typescript
// api-gateway/src/middleware/auth.middleware.ts
export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

### ✅ DO: Use variáveis de ambiente para secrets

```typescript
// ❌ Não faça isso
const JWT_SECRET = 'my-secret-key';

// ✅ Faça isso
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be defined');
}
```

### ✅ DO: Hash senhas com bcrypt

```python
# services/auth-service/utils/password.py
from passlib.context import CryptContext

pwd_context = CryptContext(
    schemes=["bcrypt"],
    bcrypt__rounds=12,  # ✅ Custo apropriado
)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)
```

### ✅ DO: Implemente rate limiting

```typescript
// api-gateway/src/middleware/rate-limit.middleware.ts
export const rateLimitMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutos
  max: 100,                   // 100 requisições
  message: 'Too many requests',
});

// Rate limit mais restritivo para auth
export const authRateLimitMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,  // ✅ Apenas 5 tentativas de login
});
```

---

## ⚡ Performance

### ✅ DO: Use cache Redis para dados frequentes

```python
# services/user-service/main.py
import redis

redis_client = redis.from_url(os.getenv("REDIS_URL"))

@app.get("/users/{user_id}")
async def get_user(user_id: str):
    # 1. Tentar cache primeiro
    cached = redis_client.get(f"user:{user_id}")
    if cached:
        return json.loads(cached)

    # 2. Se não houver cache, buscar do DB
    user = await user_repo.get_by_id(user_id)

    # 3. Cachear resultado
    redis_client.setex(
        f"user:{user_id}",
        3600,  # 1 hora
        json.dumps(user.dict())
    )

    return user
```

### ✅ DO: Use conexões de banco de dados em pool

```python
# services/auth-service/utils/database.py
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,         # ✅ Pool configurado
    max_overflow=10,
    pool_pre_ping=True,   # ✅ Verifica conexões antes de usar
)
```

### ✅ DO: Pagine resultados grandes

```python
# services/user-service/main.py
@app.get("/users")
async def get_users(
    page: int = 1,
    limit: int = 20,      # ✅ Limite padrão
    db: AsyncSession = Depends(get_db)
):
    # Calcular offset
    offset = (page - 1) * limit

    # Query com paginação
    result = await db.execute(
        select(User)
        .offset(offset)
        .limit(limit)
    )

    users = result.scalars().all()

    return {
        "data": users,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total_count,
        }
    }
```

### ✅ DO: Use índices no banco de dados

```python
# services/auth-service/models/db_models.py
class User(Base):
    __tablename__ = "users"

    id = Column(UUID, primary_key=True)
    email = Column(String, unique=True, index=True)  # ✅ Índice
    created_at = Column(DateTime, index=True)        # ✅ Índice para ordenação
```

---

## 🧪 Testes

### ✅ DO: Teste cada camada separadamente

```python
# services/auth-service/tests/test_user_repository.py
import pytest
from repositories.user_repository import UserRepository

@pytest.mark.asyncio
async def test_create_user(db_session):
    # ✅ Teste unitário do repository
    repo = UserRepository(db_session)

    user_data = {
        "email": "test@example.com",
        "name": "Test User",
        "password_hash": "hashed",
    }

    user = await repo.create(user_data)

    assert user.email == "test@example.com"
    assert user.name == "Test User"
```

### ✅ DO: Use fixtures para dados de teste

```python
# services/auth-service/tests/conftest.py
import pytest
from utils.database import Base, engine

@pytest.fixture
async def db_session():
    # Setup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Provide session
    async with AsyncSessionLocal() as session:
        yield session

    # Teardown
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
```

### ✅ DO: Teste endpoints E2E

```typescript
// web-admin/tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('user can register and login', async ({ page }) => {
  await page.goto('/register');

  // ✅ Teste E2E completo
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'SecurePass123');
  await page.fill('[name="name"]', 'Test User');
  await page.click('[type="submit"]');

  await expect(page).toHaveURL('/dashboard');
});
```

---

## 🚀 DevOps

### ✅ DO: Use Docker multi-stage builds

```dockerfile
# infrastructure/docker/Dockerfiles/Dockerfile.python
# ✅ Build stage
FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# ✅ Runtime stage (menor imagem final)
FROM python:3.12-slim
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]
```

### ✅ DO: Use health checks

```yaml
# infrastructure/docker/docker-compose.dev.yml
services:
  auth-service:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

```python
# services/auth-service/main.py
@app.get("/health")
async def health_check():
    # ✅ Health check simples
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
    }

@app.get("/health/ready")
async def readiness_check(db: AsyncSession = Depends(get_db)):
    # ✅ Verifica dependências
    try:
        await db.execute("SELECT 1")
        return {"status": "ready"}
    except Exception:
        raise HTTPException(status_code=503, detail="Not ready")
```

### ✅ DO: Use variáveis de ambiente adequadamente

```typescript
// web-admin/src/env.js
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(),
    NODE_ENV: z.enum(["development", "test", "production"]),
  },
  client: {
    NEXT_PUBLIC_API_URL: z.string().url(),
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
});
```

---

## 📊 Monitoramento

### ✅ DO: Use logging estruturado

```python
# services/auth-service/main.py
import logging
import json

class JSONFormatter(logging.Formatter):
    def format(self, record):
        return json.dumps({
            "timestamp": self.formatTime(record),
            "level": record.levelname,
            "service": "auth-service",
            "message": record.getMessage(),
            "path": getattr(record, "path", None),
        })

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
logger.handlers[0].setFormatter(JSONFormatter())
```

### ✅ DO: Adicione métricas Prometheus

```python
# services/auth-service/main.py
from prometheus_client import Counter, Histogram, make_asgi_app

# Definir métricas
request_count = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "endpoint", "status"]
)

request_duration = Histogram(
    "http_request_duration_seconds",
    "HTTP request duration",
    ["method", "endpoint"]
)

# Middleware para coletar métricas
@app.middleware("http")
async def add_metrics(request: Request, call_next):
    start_time = time.time()

    response = await call_next(request)

    duration = time.time() - start_time

    request_count.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()

    request_duration.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)

    return response

# Endpoint de métricas
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)
```

### ✅ DO: Use tracing distribuído

```python
# services/auth-service/main.py
from opentelemetry import trace
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

tracer = trace.get_tracer(__name__)

FastAPIInstrumentor.instrument_app(app)

@app.get("/users")
async def get_users():
    with tracer.start_as_current_span("get_users") as span:
        span.set_attribute("service", "auth-service")

        # Sua lógica aqui
        users = await user_repo.get_all()

        span.set_attribute("user_count", len(users))

        return users
```

---

## 🎯 Resumo das Decisões Arquiteturais

| Decisão | Escolha | Alternativas Consideradas | Por quê? |
|---------|---------|--------------------------|----------|
| **Tipagem Compartilhada** | Zod → Pydantic | OpenAPI, GraphQL, Proto | Simples, type-safe, DX excelente |
| **API Gateway** | Express + JWT | Kong, Traefik | Controle total, customizável |
| **Comunicação Sync** | HTTP REST | gRPC | Mais simples, debugging fácil |
| **Comunicação Async** | RabbitMQ | Kafka, Redis Streams | Simples, feature-rich |
| **Cache** | Redis | Memcached | Mais features (pub/sub, streams) |
| **Database** | PostgreSQL | MySQL, MongoDB | ACID, JSON support, maduro |
| **Frontend Web** | Next.js + tRPC | Remix, SvelteKit | Ecosystem, tRPC integration |
| **Frontend Mobile** | React Native | Flutter, Native | Compartilha lógica com web |
| **Observabilidade** | Prometheus + Grafana | Datadog, New Relic | Open-source, self-hosted |
| **Orquestração Prod** | Kubernetes | Docker Swarm, Nomad | Padrão da indústria |

---

## 📚 Recursos Adicionais

- [12 Factor App](https://12factor.net/)
- [Microservices Patterns](https://microservices.io/patterns/)
- [FastAPI Best Practices](https://fastapi.tiangolo.com/tutorial/)
- [Next.js Best Practices](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/docs)

---

Desenvolvido com ❤️ para a comunidade MicroStack
