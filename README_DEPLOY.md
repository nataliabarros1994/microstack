# 🌐 Deploy do MicroStack SaaS

Este documento explica como fazer deploy completo do MicroStack para produção.

## 🎯 Visão Geral

Seu SaaS será implantado em 3 plataformas gratuitas:

| Componente | Plataforma | Custo | URL Exemplo |
|------------|-----------|-------|-------------|
| **Web Admin** | Vercel | Grátis | `https://seu-app.vercel.app` |
| **API Gateway** | Render | Grátis* | `https://microstack-gateway.onrender.com` |
| **Auth Service** | Render | Grátis* | `https://microstack-auth.onrender.com` |
| **PostgreSQL** | Render | Grátis* | Internal URL |
| **Redis** | Render | Grátis* | Internal URL |

*Com limitações (apps dormem após 15 min de inatividade)

---

## ⚡ Início Rápido

### Opção 1: Script Automático

```bash
cd /home/nataliabarros1994/Downloads/MicroStack
bash setup-deploy.sh
```

O script irá:
- ✅ Inicializar Git
- ✅ Verificar arquivos de configuração
- ✅ Gerar JWT_SECRET seguro
- ✅ Preparar commit inicial

### Opção 2: Manual

Siga o guia: **[QUICK_DEPLOY.md](./QUICK_DEPLOY.md)** (10-15 minutos)

---

## 📚 Documentação Completa

- **[QUICK_DEPLOY.md](./QUICK_DEPLOY.md)** - Guia rápido passo-a-passo
- **[DEPLOY.md](./DEPLOY.md)** - Guia completo e detalhado
- **[DEPLOY_CHECKLIST.md](./DEPLOY_CHECKLIST.md)** - Checklist para validação

---

## 🔐 Segurança

### Gerar JWT Secret

```bash
openssl rand -base64 32
```

Use o **mesmo valor** em:
- Auth Service (variável `JWT_SECRET`)
- API Gateway (variável `JWT_SECRET`)

### Variáveis de Ambiente Sensíveis

**NUNCA commite no Git:**
- `JWT_SECRET`
- `DATABASE_URL`
- `REDIS_URL`
- Qualquer arquivo `.env*`

Já configurado no `.gitignore`.

---

## 🎯 Arquitetura de Deploy

```
┌─────────────────────────────────────────────────────────┐
│                     USUÁRIOS                             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
         ┌──────────────────────┐
         │   Web Admin (Vercel) │
         │   Next.js + tRPC     │
         └──────────┬───────────┘
                    │ HTTPS
                    ▼
         ┌──────────────────────┐
         │ API Gateway (Render) │
         │   Node.js/Express    │
         └──────────┬───────────┘
                    │ Internal Network
                    ▼
         ┌──────────────────────┐
         │ Auth Service (Render)│
         │   Python/FastAPI     │
         └──────────┬───────────┘
                    │
         ┌──────────┴───────────┐
         ▼                      ▼
    ┌─────────┐          ┌─────────┐
    │PostgreSQL│          │  Redis  │
    │ (Render) │          │(Render) │
    └─────────┘          └─────────┘
```

---

## 📊 Limitações do Plano Free

### Render.com Free Tier

**Recursos:**
- 750 horas/mês por serviço
- 512 MB RAM
- Shared CPU

**Limitações:**
- ⏰ Apps "dormem" após 15 min sem tráfego
- 🐌 Cold start: 30-60 segundos no primeiro acesso
- 📦 100 GB bandwidth/mês
- 💾 PostgreSQL: 256 MB storage

**Solução para Cold Start:**
- Usar serviço de ping (ex: cron-job.org)
- Upgrade para plano pago ($7/mês) mantém ativo 24/7

### Vercel Free Tier

**Recursos:**
- Deploy instantâneo
- Global CDN
- Sem cold start

**Limitações:**
- 100 GB bandwidth/mês
- 100 builds/dia
- Sem limites de sites

---

## 🧪 Testar Deploy

### 1. Health Checks

```bash
# API Gateway
curl https://SEU-GATEWAY.onrender.com/health

# Auth Service
curl https://SEU-AUTH.onrender.com/health
```

### 2. Registro de Usuário

```bash
curl -X POST https://SEU-GATEWAY.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@exemplo.com",
    "password": "Teste123",
    "name": "Usuário Teste",
    "role": "user",
    "is_active": true
  }'
```

### 3. Login

```bash
curl -X POST https://SEU-GATEWAY.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@exemplo.com",
    "password": "Teste123"
  }'
```

### 4. Web Admin

Abra no navegador: `https://seu-app.vercel.app`

---

## 🔧 Configurações Importantes

### Web Admin (.env no Vercel)

```env
NEXT_PUBLIC_API_URL=https://microstack-gateway.onrender.com
```

### API Gateway (.env no Render)

```env
NODE_ENV=production
PORT=10000
JWT_SECRET=sua-chave-secreta-32-chars
AUTH_SERVICE_URL=https://microstack-auth.onrender.com
CORS_ORIGINS=https://seu-app.vercel.app
```

### Auth Service (.env no Render)

```env
ENVIRONMENT=production
JWT_SECRET=mesma-chave-do-api-gateway
JWT_ALGORITHM=HS256
DATABASE_URL=postgresql+asyncpg://... (fornecido pelo Render)
REDIS_URL=redis://... (fornecido pelo Render)
```

---

## 📝 Checklist Pré-Deploy

- [ ] Código commitado no GitHub
- [ ] `.gitignore` configurado
- [ ] JWT_SECRET gerado (32+ caracteres)
- [ ] Contas criadas (Vercel + Render)
- [ ] Documentação lida
- [ ] Variáveis de ambiente preparadas

---

## 🚀 Ordem de Deploy Recomendada

1. **Databases** (Render)
   - PostgreSQL
   - Redis

2. **Backend Services** (Render)
   - Auth Service
   - API Gateway

3. **Frontend** (Vercel)
   - Web Admin

4. **Integração**
   - Conectar URLs
   - Testar end-to-end

---

## 🆘 Troubleshooting

### Apps não iniciam

**Problema:** Serviço em "Deploy failed"

**Solução:**
1. Verificar logs no Render Dashboard
2. Verificar se todas as variáveis de ambiente estão configuradas
3. Verificar build command e start command

### CORS Error

**Problema:** `Access-Control-Allow-Origin` error no navegador

**Solução:**
1. Verificar `CORS_ORIGINS` no API Gateway
2. Deve incluir `https://` e URL exata do Vercel
3. Exemplo: `CORS_ORIGINS=https://seu-app.vercel.app`

### Database Connection Error

**Problema:** Auth Service não conecta ao PostgreSQL

**Solução:**
1. Usar "Internal Database URL" (não External)
2. Verificar se database está "Available"
3. Formato correto: `postgresql+asyncpg://user:pass@host:port/db`

### Cold Start Lento

**Problema:** Primeira requisição demora muito

**Explicação:**
- Apps Free dormem após 15 min
- Render precisa "acordar" o app
- Normal no plano gratuito

**Soluções:**
1. Aguardar 30-60 segundos
2. Usar serviço de ping para manter ativo
3. Upgrade para plano pago ($7/mês)

---

## 📈 Próximos Passos Após Deploy

### 1. Domínio Personalizado

**Vercel:**
- Settings → Domains → Add
- Configure DNS do seu domínio

**Render:**
- Settings → Custom Domain
- Configure DNS do seu domínio

### 2. Monitoramento

**Logs:**
- Render: Dashboard → Logs
- Vercel: Dashboard → Logs

**Métricas:**
- Render: Dashboard → Metrics
- Vercel: Analytics

### 3. CI/CD

**Já configurado automaticamente:**
- Push no GitHub → Deploy automático
- Pull Requests → Preview deploys (Vercel)

### 4. Upgrade para Produção

**Quando necessário:**
- Render Standard: $7/mês (sem cold start)
- Vercel Pro: $20/mês (analytics avançado)
- Databases maiores: A partir de $7/mês

---

## 📞 Suporte

**Documentação:**
- Render: https://render.com/docs
- Vercel: https://vercel.com/docs
- Next.js: https://nextjs.org/docs
- FastAPI: https://fastapi.tiangolo.com

**Issues do Projeto:**
- GitHub: https://github.com/SEU_USUARIO/microstack/issues

---

## ✅ Deploy Completo!

Após seguir todos os passos, você terá:

- ✅ SaaS rodando 24/7 (com cold start no free tier)
- ✅ HTTPS em todos os endpoints
- ✅ Deploy automático via GitHub
- ✅ Databases gerenciados
- ✅ Logs e métricas disponíveis

**URLs finais:**
- Web: `https://seu-app.vercel.app`
- API: `https://microstack-gateway.onrender.com`
- Docs: `https://microstack-auth.onrender.com/docs`

---

**Criado com:** Claude Code
**Versão:** 1.0.0
**Última atualização:** 2025
