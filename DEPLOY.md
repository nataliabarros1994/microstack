# 🚀 Guia de Deploy - MicroStack SaaS

Este guia te ajudará a fazer o deploy completo do MicroStack em produção usando serviços gratuitos.

## 📋 Pré-requisitos

1. Conta no GitHub (para versionamento)
2. Conta no Vercel (para Web Admin)
3. Conta no Render.com ou Railway.app (para microserviços)

---

## 🎯 Estratégia de Deploy

```
┌─────────────────────────────────────────────────────────┐
│                    INTERNET (Público)                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐    ┌──────────────┐                  │
│  │  Web Admin   │───▶│ API Gateway  │                  │
│  │   (Vercel)   │    │  (Render)    │                  │
│  └──────────────┘    └──────┬───────┘                  │
│                              │                           │
│                              ▼                           │
│                     ┌────────────────┐                  │
│                     │  Auth Service  │                  │
│                     │   (Render)     │                  │
│                     └────────┬───────┘                  │
│                              │                           │
│                              ▼                           │
│              ┌───────────────────────────┐              │
│              │  PostgreSQL + Redis       │              │
│              │     (Render DB)           │              │
│              └───────────────────────────┘              │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Parte 1: Preparar Repositório GitHub

### 1.1 Criar Repositório no GitHub

```bash
cd /home/nataliabarros1994/Downloads/MicroStack

# Inicializar git (se ainda não foi feito)
git init

# Adicionar .gitignore
cat > .gitignore << 'EOF'
# Node
node_modules/
dist/
.next/
*.log

# Python
__pycache__/
*.py[cod]
*$py.class
venv/
.Python
*.so

# Environment
.env
.env.local
.env.production.local
*.env

# Docker
.docker/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Build
build/
*.tsbuildinfo
EOF

# Adicionar todos os arquivos
git add .

# Commit inicial
git commit -m "Initial commit - MicroStack SaaS Platform"

# Criar repositório no GitHub (via web) e então:
git remote add origin https://github.com/SEU_USUARIO/microstack.git
git branch -M main
git push -u origin main
```

---

## 🌐 Parte 2: Deploy do Web Admin (Vercel)

### 2.1 Deploy Automático

1. **Acesse:** https://vercel.com
2. **Click:** "Add New Project"
3. **Import:** Seu repositório GitHub `microstack`
4. **Configure:**
   - Framework Preset: `Next.js`
   - Root Directory: `web-admin`
   - Build Command: `npm run build`
   - Output Directory: `.next`

5. **Environment Variables:**
```
NEXT_PUBLIC_API_URL=https://microstack-api.onrender.com
```

6. **Click:** Deploy

### 2.2 Resultado

Após alguns minutos você terá:
- ✅ URL pública: `https://seu-app.vercel.app`
- ✅ Deploy automático a cada push no GitHub
- ✅ HTTPS gratuito

---

## 🔧 Parte 3: Deploy dos Microserviços (Render.com)

### 3.1 Deploy do Auth Service

1. **Acesse:** https://render.com
2. **Click:** "New +" → "Web Service"
3. **Connect:** Seu repositório GitHub
4. **Configure:**
   - Name: `microstack-auth-service`
   - Region: `Oregon (US West)`
   - Branch: `main`
   - Root Directory: `services/auth-service`
   - Runtime: `Python 3`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Instance Type: `Free`

5. **Environment Variables:**
```
ENVIRONMENT=production
PORT=10000
JWT_SECRET=sua-chave-secreta-minimo-32-caracteres
JWT_ALGORITHM=HS256
JWT_ISSUER=microstack-auth
JWT_AUDIENCE=web,mobile
DATABASE_URL=postgresql+asyncpg://... (fornecido pelo Render)
REDIS_URL=redis://... (fornecido pelo Render)
```

6. **Click:** Create Web Service

### 3.2 Criar PostgreSQL Database

1. **No Render:** "New +" → "PostgreSQL"
2. **Configure:**
   - Name: `microstack-auth-db`
   - Database: `microstack_auth`
   - User: `microstack_user`
   - Region: `Oregon (US West)`
   - Instance Type: `Free`

3. **Copiar:** A "Internal Database URL"
4. **Colar:** No Auth Service como `DATABASE_URL`

### 3.3 Criar Redis

1. **No Render:** "New +" → "Redis"
2. **Configure:**
   - Name: `microstack-redis`
   - Region: `Oregon (US West)`
   - Instance Type: `Free`

3. **Copiar:** A "Internal Redis URL"
4. **Colar:** No Auth Service como `REDIS_URL`

### 3.4 Deploy do API Gateway

1. **No Render:** "New +" → "Web Service"
2. **Configure:**
   - Name: `microstack-api-gateway`
   - Root Directory: `api-gateway`
   - Runtime: `Node`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

3. **Environment Variables:**
```
NODE_ENV=production
PORT=10000
JWT_SECRET=mesma-chave-do-auth-service
AUTH_SERVICE_URL=https://microstack-auth-service.onrender.com
CORS_ORIGINS=https://seu-app.vercel.app
```

---

## 🔄 Parte 4: Conectar Tudo

### 4.1 Atualizar URLs no Vercel

Volte ao Vercel e atualize a variável:
```
NEXT_PUBLIC_API_URL=https://microstack-api-gateway.onrender.com
```

Então faça redeploy:
```bash
git commit --allow-empty -m "Trigger redeploy"
git push
```

### 4.2 Testar a Integração

```bash
# Registrar usuário via API pública
curl -X POST https://microstack-api-gateway.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@exemplo.com",
    "password": "Senha123",
    "name": "Usuário Teste",
    "role": "user",
    "is_active": true
  }'

# Login
curl -X POST https://microstack-api-gateway.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@exemplo.com",
    "password": "Senha123"
  }'
```

---

## ✅ Parte 5: Verificar Deploy

### Checklist Final

- [ ] Web Admin acessível em `https://seu-app.vercel.app`
- [ ] API Gateway respondendo em `https://microstack-api-gateway.onrender.com/health`
- [ ] Auth Service respondendo em `https://microstack-auth-service.onrender.com/health`
- [ ] PostgreSQL conectado (sem erros no log)
- [ ] Redis conectado (sem erros no log)
- [ ] Registro de usuário funcionando
- [ ] Login funcionando e retornando JWT

---

## 🎉 URLs Finais

Após o deploy, você terá:

- **Web Admin:** `https://seu-app.vercel.app`
- **API Gateway:** `https://microstack-api-gateway.onrender.com`
- **Auth Service:** `https://microstack-auth-service.onrender.com`
- **Swagger Docs:** `https://microstack-auth-service.onrender.com/docs`

---

## 🚨 Limitações do Plano Free

### Render.com Free Tier:
- ⏰ Apps dormem após 15 minutos de inatividade
- 🔄 Primeiro acesso pode levar 30-60 segundos (cold start)
- 💾 Databases têm limite de armazenamento
- 🌐 750 horas/mês de runtime

### Vercel Free Tier:
- ✅ Sem cold start
- 📊 100GB bandwidth/mês
- ⚡ Deploy instantâneo

---

## 🔒 Segurança em Produção

### IMPORTANTE: Antes de ir para produção

1. **Gerar chaves seguras:**
```bash
# Gerar JWT_SECRET forte
openssl rand -base64 32
```

2. **Configurar CORS corretamente:**
```env
CORS_ORIGINS=https://seu-dominio.com,https://www.seu-dominio.com
```

3. **Habilitar HTTPS everywhere** (já vem por padrão no Vercel/Render)

4. **Configurar rate limiting** (já implementado no API Gateway)

5. **Monitorar logs:**
   - Render Dashboard → Logs
   - Vercel Dashboard → Logs

---

## 🎯 Próximos Passos

1. **Domínio Personalizado:**
   - Configure em Vercel: Settings → Domains
   - Configure em Render: Settings → Custom Domain

2. **CI/CD:**
   - Deploy automático já configurado via GitHub

3. **Monitoramento:**
   - Configurar Sentry para error tracking
   - Configurar Logtail/Papertrail para logs centralizados

4. **Backups:**
   - Render faz backup automático dos databases
   - Configure backups adicionais via scripts

---

## 📞 Precisa de Ajuda?

Se encontrar algum erro durante o deploy:

1. Verifique os logs no Render Dashboard
2. Verifique as variáveis de ambiente
3. Teste localmente com Docker primeiro
4. Consulte a documentação: [Render Docs](https://render.com/docs)

---

**Pronto!** 🎉 Seu SaaS está no ar!
