# MicroStack - Arquitetura Completa

## Visão Geral
SaaS de microserviços escalável com Python (FastAPI) + React Native + T3 Stack (Next.js).

## Estrutura do Projeto

```
microstack/
├── services/                    # Microserviços Python (FastAPI)
│   ├── auth-service/           # Autenticação e autorização
│   ├── user-service/           # Gerenciamento de usuários
│   ├── payment-service/        # Pagamentos e assinaturas
│   └── shared/                 # Código compartilhado entre serviços
│       ├── middleware/
│       ├── database/
│       └── utils/
├── api-gateway/                # Gateway central (Node.js + Express)
│   ├── src/
│   │   ├── routes/            # Roteamento para microserviços
│   │   ├── middleware/        # Auth, rate limiting, CORS
│   │   ├── proxy/            # Proxy para microserviços
│   │   └── health/           # Health checks
│   └── package.json
├── web-admin/                  # T3 Stack (Next.js + tRPC) [já existe como 'yes']
│   ├── src/
│   │   ├── app/              # Next.js App Router
│   │   ├── server/           # tRPC backend
│   │   ├── trpc/             # Cliente tRPC
│   │   └── lib/              # Utilities
│   └── package.json
├── mobile-app/                 # React Native
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── services/         # API clients
│   │   ├── store/           # Estado global (Zustand/Redux)
│   │   └── utils/
│   └── package.json
├── shared/                     # Configurações compartilhadas
│   ├── types/                 # TypeScript types compartilhados
│   ├── schemas/               # Zod schemas (fonte única da verdade)
│   ├── proto/                 # Protocol Buffers (opcional)
│   └── configs/              # Configs de ambiente
├── infrastructure/             # IaC e configs
│   ├── docker/
│   │   ├── docker-compose.dev.yml
│   │   ├── docker-compose.prod.yml
│   │   └── Dockerfiles/
│   ├── k8s/                  # Kubernetes manifests
│   │   ├── deployments/
│   │   ├── services/
│   │   └── ingress/
│   └── terraform/            # Provisionamento de infraestrutura
├── scripts/                   # Scripts de automação
│   ├── setup.sh
│   ├── migrate.sh
│   └── seed.sh
└── monitoring/                # Observabilidade
    ├── grafana/
    ├── prometheus/
    └── loki/
```

## Decisões Arquiteturais Chave

### 1. Tipagem Compartilhada (Python ↔ TypeScript)

**Solução Recomendada: Zod como Fonte Única da Verdade**

```typescript
// shared/schemas/user.schema.ts
import { z } from 'zod';

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(['admin', 'user', 'guest']),
  createdAt: z.date(),
});

export type User = z.infer<typeof userSchema>;
```

**Gerar Pydantic a partir de Zod:**
```python
# Usar ferramenta: zod-to-pydantic (custom script)
# services/auth-service/models/user.py (gerado automaticamente)
from pydantic import BaseModel, EmailStr
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    admin = "admin"
    user = "user"
    guest = "guest"

class User(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: UserRole
    created_at: datetime
```

### 2. Comunicação entre Serviços

**Padrão Recomendado: API Gateway + Event Bus**

- **Síncrono**: API Gateway → HTTP REST para microserviços
- **Assíncrono**: RabbitMQ/Redis Pub/Sub para eventos
- **tRPC**: Apenas para Web Admin ↔ Next.js API Routes
- **React Native**: HTTP direto para API Gateway

```
┌─────────────┐       ┌─────────────┐       ┌──────────────┐
│ React Native│──────>│ API Gateway │──────>│ Auth Service │
└─────────────┘       └─────────────┘       └──────────────┘
                             │
┌─────────────┐              │              ┌──────────────┐
│  Next.js    │              └─────────────>│ User Service │
│  (tRPC)     │                             └──────────────┘
└─────────────┘                                    │
       │                                           ▼
       │                                    ┌──────────────┐
       └───────────────────────────────────>│  RabbitMQ    │
                                            │ (Event Bus)  │
                                            └──────────────┘
```

### 3. Autenticação Unificada

**JWT com Issuer Único**

```typescript
// shared/types/auth.ts
export interface JWTPayload {
  sub: string;              // User ID
  email: string;
  role: string;
  iss: 'microstack-auth';   // Issuer consistente
  aud: ['web', 'mobile'];   // Audience
  exp: number;
  iat: number;
}
```

**Fluxo:**
1. Login → Auth Service gera JWT
2. API Gateway valida JWT em todas as requisições
3. Next.js usa NextAuth com custom JWT provider
4. React Native armazena token em SecureStore

### 4. Banco de Dados

**Abordagem: Database per Service + Shared DB para dados transversais**

- **auth-service**: PostgreSQL próprio (usuários, tokens)
- **user-service**: PostgreSQL próprio (perfis, preferências)
- **payment-service**: PostgreSQL próprio (transações, assinaturas)
- **shared-cache**: Redis (sessões, cache)

**Transações Distribuídas**: Saga Pattern + Outbox Pattern

### 5. tRPC + Microserviços Python

**Estrutura Recomendada:**

```typescript
// web-admin/src/server/api/routers/users.ts
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { userService } from "../../services/userService";

export const userRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(z.object({ page: z.number(), limit: z.number() }))
    .query(async ({ input }) => {
      // tRPC age como proxy/BFF para microserviço Python
      return await userService.getUsers(input);
    }),

  create: protectedProcedure
    .input(userSchema)
    .mutation(async ({ input }) => {
      return await userService.createUser(input);
    }),
});
```

```typescript
// web-admin/src/services/userService.ts
import axios from 'axios';

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:8001';

export const userService = {
  async getUsers(params: { page: number; limit: number }) {
    const response = await axios.get(`${USER_SERVICE_URL}/users`, { params });
    return response.data;
  },

  async createUser(data: any) {
    const response = await axios.post(`${USER_SERVICE_URL}/users`, data);
    return response.data;
  },
};
```

### 6. API Gateway Responsabilidades

- **Autenticação**: Validar JWT em todas as requisições
- **Rate Limiting**: Por usuário/IP
- **Roteamento**: Proxy inteligente para microserviços
- **CORS**: Configuração centralizada
- **Logging**: Request/Response logging
- **Circuit Breaker**: Resiliência

### 7. React Native Stack

```typescript
// mobile-app/src/store/authStore.ts (Zustand)
import create from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,

  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const { token, user } = await response.json();
    await SecureStore.setItemAsync('token', token);
    set({ token, user });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    set({ token: null, user: null });
  },
}));
```

### 8. Observabilidade

**Stack: OpenTelemetry + Prometheus + Grafana + Loki**

- **Logs**: Structured logging (JSON) → Loki
- **Métricas**: Prometheus + Grafana
- **Tracing**: OpenTelemetry (Jaeger)
- **Alertas**: AlertManager

### 9. DevOps Strategy

**Desenvolvimento: Docker Compose**
- Mais simples para desenvolvimento local
- Todos os serviços em um único comando
- Hot reload funciona perfeitamente

**Produção: Kubernetes**
- Auto-scaling horizontal
- Self-healing
- Rolling updates
- Secrets management

**CI/CD: GitHub Actions**
```yaml
# .github/workflows/deploy.yml
- Lint & Test todos os serviços
- Build Docker images
- Push para registry
- Deploy no Kubernetes
```

### 10. Estratégias de Deploy

**Monorepo (Recomendado para seu caso)**
- Versionamento unificado
- Refactoring mais fácil
- CI/CD simplificado
- Compartilhamento de código direto
- **Ferramenta**: Turborepo ou Nx

## Melhores Práticas Implementadas

1. **Single Source of Truth**: Zod schemas para tipagem
2. **API Gateway Pattern**: Centralização de autenticação
3. **Event-Driven**: Desacoplamento via RabbitMQ
4. **CQRS**: Separação de leitura/escrita quando necessário
5. **Circuit Breaker**: Resiliência
6. **Health Checks**: Liveness e Readiness probes
7. **Secrets Management**: Vault ou Kubernetes Secrets
8. **Database Migrations**: Alembic (Python) + Prisma (Next.js)

## Próximos Passos

1. ✅ Criar estrutura de diretórios
2. ⏳ Implementar Auth Service base
3. ⏳ Configurar API Gateway
4. ⏳ Integrar tRPC com microserviços
5. ⏳ Setup Docker Compose para desenvolvimento
6. ⏳ Implementar observabilidade básica
