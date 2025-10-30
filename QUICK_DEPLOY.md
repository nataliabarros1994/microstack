# ⚡ Deploy Rápido - MicroStack

## 🚀 3 Passos para Colocar seu SaaS Online

### Passo 1: GitHub (5 minutos)

```bash
cd /home/nataliabarros1994/Downloads/MicroStack

# Criar .gitignore
echo "node_modules/
dist/
.next/
__pycache__/
venv/
.env
.env.local
*.log
.DS_Store" > .gitignore

# Inicializar e fazer push
git init
git add .
git commit -m "Initial commit - MicroStack SaaS"

# Criar repo no GitHub e então:
git remote add origin https://github.com/SEU_USUARIO/microstack.git
git branch -M main
git push -u origin main
```

---

### Passo 2: Deploy Web Admin - Vercel (2 minutos)

1. **Acesse:** https://vercel.com/new
2. **Import:** Seu repositório GitHub
3. **Configure:**
   - Root Directory: `web-admin`
   - Build Command: `npm run build`
   - Output Directory: `.next`
4. **Add Environment Variable:**
   - `NEXT_PUBLIC_API_URL` = `https://SEU-GATEWAY.onrender.com` (preencher depois)
5. **Deploy!**

**Resultado:** Seu app estará em `https://seu-projeto.vercel.app`

---

### Passo 3: Deploy Backend - Render.com (10 minutos)

#### 3.1 Criar Databases

**PostgreSQL:**
1. https://dashboard.render.com/new/database
2. Name: `microstack-db`
3. Database: `microstack_auth`
4. Plan: **Free**
5. **Create Database**
6. **Copiar** a "Internal Database URL"

**Redis:**
1. https://dashboard.render.com/new/redis
2. Name: `microstack-redis`
3. Plan: **Free**
4. **Create Redis**
5. **Copiar** a "Connection String"

#### 3.2 Deploy Auth Service

1. https://dashboard.render.com/select-repo
2. Connect seu GitHub
3. Select: `microstack`
4. **Configure:**
   - Name: `microstack-auth`
   - Region: `Oregon`
   - Root Directory: `services/auth-service`
   - Runtime: `Python 3`
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`

5. **Environment Variables:**
```
ENVIRONMENT=production
JWT_SECRET=COLE_UMA_CHAVE_FORTE_AQUI
JWT_ALGORITHM=HS256
DATABASE_URL=cole-url-do-postgres-aqui
REDIS_URL=cole-url-do-redis-aqui
```

Para gerar JWT_SECRET:
```bash
openssl rand -base64 32
```

6. **Create Web Service**

#### 3.3 Deploy API Gateway

1. New Web Service
2. **Configure:**
   - Name: `microstack-gateway`
   - Root Directory: `api-gateway`
   - Runtime: `Node`
   - Build: `npm install && npm run build`
   - Start: `npm start`

3. **Environment Variables:**
```
NODE_ENV=production
PORT=10000
JWT_SECRET=mesma-chave-do-auth-service
AUTH_SERVICE_URL=https://microstack-auth.onrender.com
CORS_ORIGINS=https://seu-projeto.vercel.app
```

4. **Create Web Service**

---

### Passo 4: Conectar Tudo

#### 4.1 Atualizar Vercel

1. Vercel Dashboard → seu projeto → Settings → Environment Variables
2. Editar `NEXT_PUBLIC_API_URL`:
```
https://microstack-gateway.onrender.com
```
3. Redeploy → Deployments → ... → Redeploy

---

## ✅ Verificar se Funcionou

```bash
# Health Check
curl https://microstack-gateway.onrender.com/health

# Registrar usuário
curl -X POST https://microstack-gateway.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seu@email.com",
    "password": "SuaSenha123",
    "name": "Seu Nome",
    "role": "admin",
    "is_active": true
  }'

# Acessar Web App
# Abrir: https://seu-projeto.vercel.app
```

---

## 🎉 Pronto!

Seus links públicos:
- **Web App:** `https://seu-projeto.vercel.app`
- **API Gateway:** `https://microstack-gateway.onrender.com`
- **Auth Service:** `https://microstack-auth.onrender.com/docs`

---

## ⚠️ Importante: Plano Free

**Render.com Free:**
- Apps "dormem" após 15 min de inatividade
- Primeiro acesso demora ~30-60 segundos (cold start)
- Para manter ativo 24/7, faça upgrade para pago ($7/mês)

**Vercel Free:**
- Sempre ativo, sem cold start
- Perfeito para frontend

---

## 🔧 Troubleshooting

**Build falhou?**
- Verifique logs no Render Dashboard
- Verifique se todas as variáveis de ambiente estão configuradas

**App não conecta ao banco?**
- Verifique se a DATABASE_URL está correta
- Use a "Internal Database URL" do Render

**CORS error?**
- Verifique se CORS_ORIGINS tem a URL correta do Vercel
- Deve incluir https://

---

## 📞 Precisa de Ajuda?

Consulte o guia completo: [DEPLOY.md](./DEPLOY.md)
