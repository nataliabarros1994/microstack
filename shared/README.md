# @microstack/shared

**Biblioteca compartilhada de tipos, schemas e configurações do MicroStack.**

Este pacote é a **fonte única da verdade** para todos os tipos e contratos de dados entre os serviços.

## Filosofia

1. **Zod como fonte primária**: Todos os schemas são definidos em Zod (TypeScript)
2. **Geração automática**: Modelos Pydantic são gerados automaticamente a partir dos schemas Zod
3. **Type-safe**: Garantia de tipos em toda a stack (TypeScript + Python)
4. **Versionamento**: Mudanças nos schemas são versionadas e sincronizadas

## Estrutura

```
shared/
├── schemas/           # Zod schemas (fonte única da verdade)
│   ├── user.schema.ts
│   ├── auth.schema.ts
│   ├── payment.schema.ts
│   └── common.schema.ts
├── types/            # TypeScript types auxiliares
├── configs/          # Configurações compartilhadas
└── scripts/          # Scripts de geração
    └── generate-pydantic.js
```

## Uso

### No TypeScript (Web Admin, Mobile, API Gateway)

```typescript
import { userSchema, UserCreate } from '@microstack/shared';

// Validação
const result = userSchema.parse(userData);

// Type inference
const newUser: UserCreate = {
  email: 'user@example.com',
  name: 'John Doe',
  password: 'secure123',
  role: 'user',
};
```

### No Python (Microserviços)

```python
from services.shared.models.user import UserCreate, UserBase

# Validação Pydantic
user = UserCreate(
    email="user@example.com",
    name="John Doe",
    password="secure123",
    role="user"
)

# Serialização
user_dict = user.model_dump()
```

## Workflow de Desenvolvimento

### Adicionando um novo schema

1. **Criar schema Zod**:
```bash
# shared/schemas/product.schema.ts
import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  price: z.number().positive(),
});
```

2. **Gerar modelos Pydantic**:
```bash
cd shared
npm run generate:pydantic
```

3. **Usar em todos os serviços**:
   - ✅ TypeScript: import automático
   - ✅ Python: models gerados em `services/shared/models/`

### Modificando um schema existente

1. Editar o schema Zod
2. Rodar `npm run generate:pydantic`
3. Verificar quebras de compatibilidade
4. Atualizar versão se necessário

## Scripts Disponíveis

```bash
# Build TypeScript
npm run build

# Watch mode para desenvolvimento
npm run dev

# Gerar modelos Pydantic
npm run generate:pydantic

# Type checking
npm run typecheck
```

## Integração com Monorepo

Este pacote pode ser referenciado por outros packages do monorepo:

```json
{
  "dependencies": {
    "@microstack/shared": "*"
  }
}
```

## Vantagens desta Abordagem

### ✅ Vantagens

1. **Single Source of Truth**: Um lugar para definir todos os contratos
2. **Type Safety**: Tipos garantidos em toda a stack
3. **Refactoring fácil**: Mudar um schema atualiza tudo
4. **Documentação automática**: Schemas servem como documentação
5. **Validação consistente**: Mesmas regras em frontend e backend

### ⚠️ Considerações

1. **Build step necessário**: Precisa rodar o gerador ao mudar schemas
2. **Dependência**: Todos os serviços dependem deste pacote
3. **Versionamento**: Mudanças breaking precisam ser coordenadas

## Alternativas Consideradas

### 1. OpenAPI/Swagger
- ❌ Mais verboso
- ❌ Menos type-safe no TypeScript
- ✅ Padrão da indústria

### 2. Protocol Buffers
- ✅ Performance excelente
- ✅ Contratos rígidos
- ❌ Curva de aprendizado
- ❌ Menos flexível

### 3. GraphQL
- ✅ Schema forte
- ✅ Flexibilidade de queries
- ❌ Overhead para microserviços simples
- ❌ Mais complexo

### 4. Zod → Pydantic (Escolhida)
- ✅ Simples e direto
- ✅ Type-safe em ambas as linguagens
- ✅ Validação runtime
- ✅ Fácil de manter
- ✅ Integração perfeita com tRPC

## Roadmap

- [ ] Adicionar validações customizadas
- [ ] Gerar documentação automática (OpenAPI)
- [ ] Versionamento de schemas
- [ ] Testes de compatibilidade
- [ ] CI/CD para verificar mudanças breaking
