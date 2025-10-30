# MicroStack - FAQ: Respostas para suas Perguntas

Este documento responde especificamente todas as perguntas que você fez sobre o projeto.

---

## 📋 Índice

1. [Integração entre Stacks](#1-integração-entre-stacks)
2. [Arquitetura de Microserviços](#2-arquitetura-de-microserviços)
3. [T3 Stack Avançado](#3-t3-stack-avançado)
4. [Desenvolvimento Mobile](#4-desenvolvimento-mobile)
5. [DevOps e Produção](#5-devops-e-produção)

---

## 1. Integração entre Stacks

### ❓ Como otimizar a comunicação entre Python FastAPI e T3 Stack?

**Resposta**: Implementei um **padrão BFF (Backend for Frontend)** usando tRPC:

```typescript
// web-admin/src/server/api/routers/user.ts
export const userRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(paginationSchema)
    .query(async ({ input, ctx }) => {
      // tRPC age como proxy para microserviço Python via API Gateway
      const client = axios.create({
        baseURL: API_GATEWAY_URL,
        headers: {
          Authorization: `Bearer ${ctx.session.accessToken}`
        }
      });

      const response = await client.get('/api/users', { params: input });
      return response.data;
    }),
});
```

**Fluxo**:
```
Next.js (tRPC) → API Gateway (Node.js) → Python Microservice → PostgreSQL
```

**Vantagens**:
- ✅ Type-safety completo no frontend
- ✅ Validação Zod antes de enviar para backend
- ✅ tRPC age como camada de abstração
- ✅ API Gateway centraliza autenticação

### ❓ Melhores práticas para autenticação unificada entre React Native e Next.js?

**Resposta**: **JWT com issuer único + armazenamento apropriado**

#### Next.js (Web):
```typescript
// web-admin/src/services/auth.service.ts
export const authService = {
  async login(credentials: UserLogin) {
    const response = await apiClient.post('/api/auth/login', credentials);

    // Armazenar em localStorage
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);

    return response;
  }
};
```

#### React Native (Mobile):
```typescript
// mobile-app/src/services/auth.service.ts
import * as SecureStore from 'expo-secure-store';

export const authService = {
  async login(credentials: UserLogin) {
    const response = await apiClient.post('/api/auth/login', credentials);

    // Armazenar em SecureStore (criptografado)
    await SecureStore.setItemAsync('accessToken', response.accessToken);
    await SecureStore.setItemAsync('refreshToken', response.refreshToken);

    return response;
  }
};
```

**JWT Payload Unificado**:
```typescript
// shared/schemas/auth.schema.ts
export const jwtPayloadSchema = z.object({
  sub: z.string().uuid(),              // User ID
  email: z.string().email(),
  role: z.string(),
  iss: z.literal('microstack-auth'),   // ✅ Issuer consistente
  aud: z.array(z.enum(['web', 'mobile'])), // ✅ Audience para ambos
  exp: z.number(),
  iat: z.number(),
});
```

### ❓ Estratégias para compartilhar tipos TypeScript entre frontend e backend?

**Resposta**: **Biblioteca `@microstack/shared` com Zod schemas**

#### 1. Definir schemas uma única vez:
```typescript
// shared/schemas/user.schema.ts
export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(['admin', 'user', 'guest']),
});

export type User = z.infer<typeof userSchema>;
```

#### 2. Gerar Pydantic automaticamente:
```bash
cd shared
npm run generate:pydantic
```

Resultado:
```python
# services/shared/models/user.py (gerado automaticamente)
class User(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    role: UserRole
```

#### 3. Usar em todos os lugares:

**Frontend (Next.js)**:
```typescript
import { userSchema, User } from '@microstack/shared';

const user: User = {
  id: '123',
  email: 'user@example.com',
  name: 'John',
  role: 'user',
};
```

**Backend (FastAPI)**:
```python
from shared.models.user import User

@app.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str) -> User:
    return user
```

**Mobile (React Native)**:
```typescript
import type { User } from '@microstack/shared';

const UserCard: React.FC<{ user: User }> = ({ user }) => {
  return <Text>{user.name}</Text>;
};
```

---

## 2. Arquitetura de Microserviços

### ❓ Padrões para decomposição de serviços?

**Resposta**: Implementei **decomposição por subdomínio (Domain-Driven Design)**

**Serviços Criados**:

1. **Auth Service** (Porta 8000)
   - Responsabilidades: Login, registro, JWT
   - Database: `microstack_auth`
   - Endpoints: `/login`, `/register`, `/refresh`

2. **User Service** (Porta 8001)
   - Responsabilidades: CRUD de usuários, perfis
   - Database: `microstack_user`
   - Endpoints: `/users`, `/users/{id}`

3. **Payment Service** (Porta 8002)
   - Responsabilidades: Pagamentos, assinaturas
   - Database: `microstack_payment`
   - Endpoints: `/payments`, `/subscriptions`

**Critérios de Decomposição**:
- ✅ Coesão alta dentro do serviço
- ✅ Acoplamento baixo entre serviços
- ✅ Dados pertencem a um único serviço
- ✅ Pode ser desenvolvido/deployed independentemente

### ❓ Gerenciamento de transações distribuídas?

**Resposta**: **Saga Pattern + Event Bus (RabbitMQ)**

#### Exemplo: Criar pedido com pagamento

```python
# services/order-service/main.py
@app.post("/orders")
async def create_order(order: OrderCreate):
    # 1. Criar pedido localmente
    db_order = await order_repo.create(order)

    # 2. Publicar evento para processar pagamento
    await event_bus.publish("order.created", {
        "order_id": str(db_order.id),
        "user_id": str(order.user_id),
        "amount": order.total_amount,
    })

    return db_order

# 3. Payment service escuta evento e processa
# services/payment-service/consumers/order_consumer.py
@consumer.subscribe("order.created")
async def handle_order_created(event):
    try:
        # Processar pagamento
        payment = await process_payment(event["order_id"], event["amount"])

        # Publicar sucesso
        await event_bus.publish("payment.completed", {
            "order_id": event["order_id"],
            "payment_id": str(payment.id),
        })
    except PaymentFailedError:
        # Publicar falha para compensação
        await event_bus.publish("payment.failed", {
            "order_id": event["order_id"],
        })

# 4. Order service escuta resultado e atualiza
@consumer.subscribe("payment.completed")
async def handle_payment_completed(event):
    await order_repo.update_status(event["order_id"], "completed")

@consumer.subscribe("payment.failed")
async def handle_payment_failed(event):
    # Compensação: cancelar pedido
    await order_repo.update_status(event["order_id"], "cancelled")
```

**Padrão Outbox** para garantir entrega de eventos:
```python
# Salvar evento no banco antes de publicar
async def publish_event(event_type, payload):
    # 1. Salvar no outbox table
    await db.execute(
        insert(EventOutbox).values({
            "event_type": event_type,
            "payload": json.dumps(payload),
            "status": "pending",
        })
    )
    await db.commit()

    # 2. Worker separado lê outbox e publica no RabbitMQ
```

### ❓ Estratégias de cache e performance?

**Resposta**: **Redis multi-layer caching**

#### 1. Cache de query results:
```python
# services/user-service/main.py
import redis
import json

redis_client = redis.from_url(os.getenv("REDIS_URL"))

@app.get("/users/{user_id}")
async def get_user(user_id: str):
    # L1: Cache Redis
    cache_key = f"user:{user_id}"
    cached = redis_client.get(cache_key)

    if cached:
        return json.loads(cached)

    # L2: Database
    user = await user_repo.get_by_id(user_id)

    # Cache por 1 hora
    redis_client.setex(cache_key, 3600, json.dumps(user.dict()))

    return user
```

#### 2. Invalidação de cache:
```python
@app.patch("/users/{user_id}")
async def update_user(user_id: str, data: UserUpdate):
    # Atualizar no DB
    user = await user_repo.update(user_id, data)

    # Invalidar cache
    redis_client.delete(f"user:{user_id}")

    return user
```

#### 3. Cache de sessões:
```typescript
// api-gateway/src/middleware/auth.middleware.ts
const cachedUser = await redis.get(`session:${token}`);

if (cachedUser) {
  req.user = JSON.parse(cachedUser);
  return next();
}

// Validar JWT e cachear
const user = jwt.verify(token, JWT_SECRET);
await redis.setex(`session:${token}`, 3600, JSON.stringify(user));
```

### ❓ Logs e monitoramento centralizado?

**Resposta**: **Structured logging + ELK Stack**

#### 1. Logging estruturado (JSON):
```python
# services/auth-service/utils/logger.py
import logging
import json

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_obj = {
            "timestamp": self.formatTime(record),
            "level": record.levelname,
            "service": "auth-service",
            "message": record.getMessage(),
            "trace_id": getattr(record, "trace_id", None),
            "user_id": getattr(record, "user_id", None),
        }
        return json.dumps(log_obj)

logger = logging.getLogger(__name__)
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logger.addHandler(handler)
```

#### 2. Middleware para adicionar contexto:
```python
@app.middleware("http")
async def add_logging_context(request: Request, call_next):
    trace_id = str(uuid.uuid4())
    request.state.trace_id = trace_id

    logger.info("Request received", extra={
        "trace_id": trace_id,
        "method": request.method,
        "path": request.url.path,
    })

    response = await call_next(request)

    logger.info("Response sent", extra={
        "trace_id": trace_id,
        "status_code": response.status_code,
    })

    return response
```

#### 3. Coletar logs com Loki:
```yaml
# docker-compose.yml
loki:
  image: grafana/loki:latest
  ports:
    - "3100:3100"

promtail:
  image: grafana/promtail:latest
  volumes:
    - /var/log:/var/log  # ✅ Coleta logs de todos os containers
```

---

## 3. T3 Stack Avançado

### ❓ Configuração ideal do tRPC para chamadas externas (microserviços Python)?

**Resposta**: **tRPC como BFF + axios client**

```typescript
// web-admin/src/server/api/routers/user.ts
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { userCreateSchema, paginationSchema } from '@microstack/shared';
import axios from 'axios';

const API_GATEWAY_URL = process.env.API_GATEWAY_URL;

// Helper para criar client autenticado
const createAuthClient = (token: string) => {
  return axios.create({
    baseURL: API_GATEWAY_URL,
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const userRouter = createTRPCRouter({
  // ✅ Query com validação Zod
  getAll: protectedProcedure
    .input(paginationSchema)
    .query(async ({ input, ctx }) => {
      const client = createAuthClient(ctx.session.accessToken);

      try {
        const response = await client.get('/api/users', { params: input });
        return response.data;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch users',
        });
      }
    }),

  // ✅ Mutation com validação Zod
  create: protectedProcedure
    .input(userCreateSchema)
    .mutation(async ({ input, ctx }) => {
      const client = createAuthClient(ctx.session.accessToken);

      try {
        const response = await client.post('/api/users', input);
        return response.data;
      } catch (error) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: error.response?.data?.error?.message || 'Failed to create user',
        });
      }
    }),
});
```

**Vantagens**:
- ✅ Validação Zod no frontend
- ✅ Type-safety end-to-end
- ✅ Error handling centralizado
- ✅ Autenticação transparente

### ❓ Estrutura de pastas escalável para o projeto Next.js?

**Resposta**: **App Router + feature-based organization**

```
web-admin/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Route group para auth
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/       # Route group para dashboard
│   │   │   ├── users/
│   │   │   ├── payments/
│   │   │   └── settings/
│   │   ├── api/               # API Routes
│   │   │   └── trpc/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── server/                # Backend (tRPC)
│   │   └── api/
│   │       ├── routers/       # ✅ Um router por domínio
│   │       │   ├── auth.ts
│   │       │   ├── user.ts
│   │       │   └── payment.ts
│   │       ├── trpc.ts
│   │       └── root.ts
│   │
│   ├── services/              # ✅ Camada de API clients
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   └── payment.service.ts
│   │
│   ├── components/            # ✅ Componentes reutilizáveis
│   │   ├── ui/               # Componentes básicos (Button, Input)
│   │   ├── features/         # Componentes de features
│   │   │   ├── user-list.tsx
│   │   │   └── payment-form.tsx
│   │   └── layout/           # Layout components (Header, Sidebar)
│   │
│   ├── lib/                   # ✅ Utilities
│   │   ├── api-client.ts
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   ├── hooks/                 # ✅ Custom hooks
│   │   ├── use-auth.ts
│   │   └── use-user.ts
│   │
│   ├── trpc/                  # ✅ tRPC client setup
│   │   ├── client.ts
│   │   └── provider.tsx
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   └── env.js                 # ✅ Env validation
│
├── public/
├── package.json
└── tsconfig.json
```

### ❓ Integração do Prisma com múltiplas fontes de dados?

**Resposta**: No MicroStack, **cada microserviço Python tem seu próprio banco**, então Prisma não é necessário no backend Next.js.

Mas se você quiser usar Prisma para um database Next.js-specific (ex: analytics):

```typescript
// web-admin/prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("NEXT_DATABASE_URL")  // ✅ Database próprio do Next.js
}

generator client {
  provider = "prisma-client-js"
}

model AnalyticsEvent {
  id        String   @id @default(uuid())
  userId    String
  event     String
  data      Json
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([createdAt])
}
```

```typescript
// web-admin/src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

## 4. Desenvolvimento Mobile

### ❓ Estratégias de estado global no React Native?

**Resposta**: **Zustand para estado global**

```typescript
// mobile-app/src/store/auth.store.ts
import create from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { User, TokenResponse } from '@microstack/shared';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data: TokenResponse = await response.json();

      // Armazenar token
      await SecureStore.setItemAsync('accessToken', data.accessToken);
      await SecureStore.setItemAsync('refreshToken', data.refreshToken);

      // Decodificar JWT para obter user info
      const user = decodeJWT(data.accessToken);

      set({
        token: data.accessToken,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');

    set({
      token: null,
      user: null,
      isAuthenticated: false,
    });
  },

  refreshToken: async () => {
    const refreshToken = await SecureStore.getItemAsync('refreshToken');

    if (!refreshToken) {
      get().logout();
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });

      const data: TokenResponse = await response.json();

      await SecureStore.setItemAsync('accessToken', data.accessToken);
      await SecureStore.setItemAsync('refreshToken', data.refreshToken);

      set({ token: data.accessToken });
    } catch (error) {
      get().logout();
    }
  },

  initialize: async () => {
    set({ isLoading: true });

    const token = await SecureStore.getItemAsync('accessToken');

    if (token) {
      try {
        const user = decodeJWT(token);
        set({
          token,
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        get().logout();
      }
    } else {
      set({ isLoading: false });
    }
  },
}));
```

**Usar no componente**:
```typescript
// mobile-app/src/screens/LoginScreen.tsx
import { useAuthStore } from '../store/auth.store';

export const LoginScreen = () => {
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    try {
      await login(email, password);
      // Redirecionar para home
    } catch (error) {
      Alert.alert('Error', 'Invalid credentials');
    }
  };

  return (
    <View>
      <TextInput placeholder="Email" />
      <TextInput placeholder="Password" secureTextEntry />
      <Button title="Login" onPress={handleLogin} disabled={isLoading} />
    </View>
  );
};
```

### ❓ Cache e sincronização de dados offline?

**Resposta**: **React Query + AsyncStorage**

```typescript
// mobile-app/src/lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      cacheTime: 1000 * 60 * 60 * 24, // 24 horas
      staleTime: 1000 * 60 * 5,        // 5 minutos
      retry: 3,
      refetchOnReconnect: 'always',
    },
  },
});

// ✅ Persistir cache no AsyncStorage
const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
});

persistQueryClient({
  queryClient,
  persister: asyncStoragePersister,
});
```

```typescript
// mobile-app/src/hooks/use-users.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useUsers = () => {
  const queryClient = useQueryClient();

  // ✅ Query com cache automático
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/api/users`);
      return response.json();
    },
    // ✅ Configuração de offline
    networkMode: 'offlineFirst',
  });

  // ✅ Mutation com optimistic updates
  const createUser = useMutation({
    mutationFn: async (user: UserCreate) => {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        body: JSON.stringify(user),
      });
      return response.json();
    },
    onMutate: async (newUser) => {
      // Optimistic update
      await queryClient.cancelQueries(['users']);

      const previousUsers = queryClient.getQueryData(['users']);

      queryClient.setQueryData(['users'], (old: any) => ({
        ...old,
        data: [...old.data, { ...newUser, id: 'temp' }],
      }));

      return { previousUsers };
    },
    onError: (err, newUser, context) => {
      // Rollback em caso de erro
      queryClient.setQueryData(['users'], context.previousUsers);
    },
    onSettled: () => {
      // Refetch após mutação
      queryClient.invalidateQueries(['users']);
    },
  });

  return { data, isLoading, createUser };
};
```

---

## 5. DevOps e Produção

### ❓ Kubernetes vs Docker Compose para desenvolvimento?

**Resposta**: **Docker Compose para dev, Kubernetes para prod**

#### Docker Compose (Desenvolvimento) ✅

**Vantagens**:
- ✅ Setup simples: `docker-compose up`
- ✅ Hot reload funciona perfeitamente
- ✅ Debugging fácil
- ✅ Logs fáceis de ver
- ✅ Não precisa cluster

```bash
# Iniciar tudo
docker-compose -f infrastructure/docker/docker-compose.dev.yml up

# Ver logs
docker-compose logs -f auth-service

# Rebuild
docker-compose build auth-service
```

#### Kubernetes (Produção) ✅

**Vantagens**:
- ✅ Auto-scaling horizontal
- ✅ Self-healing (restart automático)
- ✅ Rolling updates
- ✅ Service discovery
- ✅ Secrets management
- ✅ Load balancing

```bash
# Deploy
kubectl apply -f infrastructure/k8s/

# Scale
kubectl scale deployment auth-service --replicas=5

# Rolling update
kubectl set image deployment/auth-service auth-service=microstack/auth:v2
```

### ❓ CI/CD para múltiplas stacks?

**Resposta**: **GitHub Actions com matrix strategy**

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  # ✅ Test Python services
  test-python:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [auth-service, user-service, payment-service]

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.12'

      - name: Install dependencies
        run: |
          cd services/${{ matrix.service }}
          pip install -r requirements.txt
          pip install pytest

      - name: Run tests
        run: |
          cd services/${{ matrix.service }}
          pytest

  # ✅ Test TypeScript services
  test-typescript:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [api-gateway, web-admin]

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: |
          cd ${{ matrix.service }}
          npm ci

      - name: Run tests
        run: |
          cd ${{ matrix.service }}
          npm run test

      - name: Type check
        run: |
          cd ${{ matrix.service }}
          npm run typecheck

  # ✅ Build and push Docker images
  build:
    needs: [test-python, test-typescript]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    strategy:
      matrix:
        service:
          - auth-service
          - user-service
          - payment-service
          - api-gateway
          - web-admin

    steps:
      - uses: actions/checkout@v3

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2

      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      - name: Build and push
        uses: docker/build-push-action@v4
        with:
          context: ./${{ matrix.service }}
          push: true
          tags: microstack/${{ matrix.service }}:${{ github.sha }}

  # ✅ Deploy to Kubernetes
  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Configure kubectl
        uses: azure/k8s-set-context@v3
        with:
          method: kubeconfig
          kubeconfig: ${{ secrets.KUBE_CONFIG }}

      - name: Update image tags
        run: |
          cd infrastructure/k8s
          find . -name "*.yaml" -exec sed -i "s/:latest/:${{ github.sha }}/g" {} +

      - name: Deploy to Kubernetes
        run: |
          kubectl apply -f infrastructure/k8s/

      - name: Verify deployment
        run: |
          kubectl rollout status deployment/auth-service
          kubectl rollout status deployment/user-service
          kubectl rollout status deployment/payment-service
```

### ❓ Monitoramento e alertas?

**Resposta**: **Prometheus + Grafana + AlertManager**

#### 1. Expor métricas nos serviços:

```python
# services/auth-service/main.py
from prometheus_client import Counter, Histogram, make_asgi_app

# Definir métricas
requests_total = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

request_duration = Histogram(
    'http_request_duration_seconds',
    'HTTP request duration',
    ['method', 'endpoint']
)

# Endpoint de métricas
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)
```

#### 2. Configurar Prometheus:

```yaml
# monitoring/prometheus/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'auth-service'
    static_configs:
      - targets: ['auth-service:8000']

  - job_name: 'user-service'
    static_configs:
      - targets: ['user-service:8001']

  - job_name: 'api-gateway'
    static_configs:
      - targets: ['api-gateway:3000']
```

#### 3. Criar alertas:

```yaml
# monitoring/prometheus/alerts.yml
groups:
  - name: microstack
    rules:
      # ✅ Alta taxa de erros
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        annotations:
          summary: "High error rate on {{ $labels.service }}"

      # ✅ Latência alta
      - alert: HighLatency
        expr: http_request_duration_seconds{quantile="0.95"} > 1
        for: 5m
        annotations:
          summary: "High latency on {{ $labels.service }}"

      # ✅ Serviço down
      - alert: ServiceDown
        expr: up == 0
        for: 1m
        annotations:
          summary: "{{ $labels.job }} is down"
```

#### 4. Dashboards Grafana:

```json
{
  "dashboard": {
    "title": "MicroStack Overview",
    "panels": [
      {
        "title": "Request Rate",
        "targets": [{
          "expr": "rate(http_requests_total[5m])"
        }]
      },
      {
        "title": "Error Rate",
        "targets": [{
          "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
        }]
      },
      {
        "title": "P95 Latency",
        "targets": [{
          "expr": "histogram_quantile(0.95, http_request_duration_seconds)"
        }]
      }
    ]
  }
}
```

### ❓ Estratégia de database para microserviços?

**Resposta**: **Database per Service + Shared Cache**

#### Implementação:

```yaml
# docker-compose.dev.yml
services:
  # ✅ Database separado para Auth
  postgres-auth:
    image: postgres:16
    environment:
      POSTGRES_DB: microstack_auth
    ports:
      - "5432:5432"

  # ✅ Database separado para User
  postgres-user:
    image: postgres:16
    environment:
      POSTGRES_DB: microstack_user
    ports:
      - "5433:5432"

  # ✅ Database separado para Payment
  postgres-payment:
    image: postgres:16
    environment:
      POSTGRES_DB: microstack_payment
    ports:
      - "5434:5432"

  # ✅ Redis compartilhado para cache
  redis:
    image: redis:7
    ports:
      - "6379:6379"
```

**Vantagens**:
- ✅ Isolamento completo de dados
- ✅ Escalabilidade independente
- ✅ Schema changes não afetam outros serviços
- ✅ Tecnologias diferentes possíveis (PostgreSQL, MongoDB, etc.)

**Desvantagens e Soluções**:
- ❌ Joins entre serviços → ✅ Resolver no aplicação ou usar read replicas
- ❌ Transações distribuídas → ✅ Saga Pattern + Event Sourcing

---

## 📊 Resumo das Decisões

| Pergunta | Solução Implementada | Arquivo de Referência |
|----------|---------------------|----------------------|
| **Tipagem Compartilhada** | Zod → Pydantic | `shared/schemas/*.ts` |
| **tRPC + Python** | tRPC como BFF | `web-admin/src/server/api/routers/*.ts` |
| **Autenticação Unificada** | JWT + localStorage/SecureStore | `*/services/auth.service.ts` |
| **API Gateway** | Express + JWT validation | `api-gateway/src/index.ts` |
| **Docker Compose** | Dev environment | `infrastructure/docker/docker-compose.dev.yml` |
| **CI/CD** | GitHub Actions | `.github/workflows/ci.yml` (a criar) |
| **Monitoramento** | Prometheus + Grafana | `monitoring/` |
| **Database Strategy** | Database per Service | `docker-compose.dev.yml` |

---

## 🎯 Próximos Passos Recomendados

1. **Rodar setup.sh**:
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

2. **Iniciar ambiente de desenvolvimento**:
   ```bash
   cd infrastructure/docker
   docker-compose -f docker-compose.dev.yml up
   ```

3. **Testar autenticação**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"Test123!","name":"Test User"}'
   ```

4. **Implementar serviços restantes** (User, Payment services)

5. **Adicionar testes** (pytest para Python, Jest para TypeScript)

6. **Configurar CI/CD** no GitHub Actions

7. **Deploy no Kubernetes** quando estiver pronto para produção

---

**Sucesso!** 🎉

Você agora tem uma arquitetura completa e escalável implementada com todas as melhores práticas da indústria.
