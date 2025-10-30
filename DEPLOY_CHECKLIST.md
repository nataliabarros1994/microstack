# ✅ Checklist de Deploy - MicroStack SaaS

Use este checklist para garantir que todos os passos foram executados corretamente.

---

## 📦 Pré-Deploy

### Repositório GitHub
- [ ] Repositório criado no GitHub
- [ ] `.gitignore` configurado
- [ ] Código commitado e pushed
- [ ] Branch `main` criada

### Contas Criadas
- [ ] Conta no Vercel (https://vercel.com)
- [ ] Conta no Render (https://render.com)
- [ ] Conta no GitHub conectada ao Vercel
- [ ] Conta no GitHub conectada ao Render

---

## 🌐 Deploy Frontend (Vercel)

### Web Admin
- [ ] Projeto importado do GitHub
- [ ] Root directory: `web-admin`
- [ ] Framework: Next.js detectado
- [ ] Build command: `npm run build`
- [ ] Environment variable `NEXT_PUBLIC_API_URL` configurada
- [ ] Deploy bem-sucedido
- [ ] URL pública funcionando: `https://______.vercel.app`
- [ ] Página inicial carregando

---

## 🔧 Deploy Backend (Render)

### Databases

#### PostgreSQL
- [ ] Database criado
- [ ] Nome: `microstack-db`
- [ ] Plan: Free
- [ ] Region: Oregon
- [ ] Internal Database URL copiada
- [ ] Status: Available

#### Redis
- [ ] Redis criado
- [ ] Nome: `microstack-redis`
- [ ] Plan: Free
- [ ] Connection String copiada
- [ ] Status: Available

### Auth Service
- [ ] Web Service criado
- [ ] Nome: `microstack-auth`
- [ ] Root directory: `services/auth-service`
- [ ] Runtime: Python 3
- [ ] Build command: `pip install -r requirements.txt`
- [ ] Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- [ ] Environment variables configuradas:
  - [ ] `ENVIRONMENT=production`
  - [ ] `JWT_SECRET` (32+ caracteres)
  - [ ] `JWT_ALGORITHM=HS256`
  - [ ] `DATABASE_URL` (do PostgreSQL)
  - [ ] `REDIS_URL` (do Redis)
- [ ] Deploy bem-sucedido
- [ ] Status: Live
- [ ] Health check funcionando: `https://______.onrender.com/health`
- [ ] Swagger UI acessível: `https://______.onrender.com/docs`

### API Gateway
- [ ] Web Service criado
- [ ] Nome: `microstack-gateway`
- [ ] Root directory: `api-gateway`
- [ ] Runtime: Node
- [ ] Build command: `npm install && npm run build`
- [ ] Start command: `npm start`
- [ ] Environment variables configuradas:
  - [ ] `NODE_ENV=production`
  - [ ] `PORT=10000`
  - [ ] `JWT_SECRET` (mesmo do Auth Service)
  - [ ] `AUTH_SERVICE_URL` (URL do Auth Service)
  - [ ] `CORS_ORIGINS` (URL do Vercel)
- [ ] Deploy bem-sucedido
- [ ] Status: Live
- [ ] Health check funcionando: `https://______.onrender.com/health`

---

## 🔗 Integração

### Conectar Frontend ao Backend
- [ ] URL do API Gateway copiada
- [ ] Variável `NEXT_PUBLIC_API_URL` atualizada no Vercel
- [ ] Redeploy do frontend acionado
- [ ] Novo deploy bem-sucedido

### Conectar Backend aos Databases
- [ ] Auth Service conectado ao PostgreSQL (verificar logs)
- [ ] Auth Service conectado ao Redis (verificar logs)
- [ ] Sem erros de conexão nos logs

---

## 🧪 Testes de Integração

### Teste 1: Health Checks
```bash
# Auth Service
curl https://SEU-AUTH.onrender.com/health
# Esperado: {"status":"healthy",...}

# API Gateway
curl https://SEU-GATEWAY.onrender.com/health
# Esperado: {"status":"healthy",...}
```
- [ ] Auth Service health: OK
- [ ] API Gateway health: OK

### Teste 2: Registro de Usuário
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
- [ ] Retornou `access_token`
- [ ] Retornou `refresh_token`
- [ ] Status: 201 Created

### Teste 3: Login
```bash
curl -X POST https://SEU-GATEWAY.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@exemplo.com",
    "password": "Teste123"
  }'
```
- [ ] Retornou `access_token`
- [ ] Status: 200 OK

### Teste 4: Web Admin
- [ ] Acessar `https://SEU-APP.vercel.app`
- [ ] Página carrega sem erros
- [ ] Console do navegador sem erros CORS
- [ ] Interface funcionando

---

## 🔒 Segurança

### Secrets e Keys
- [ ] `JWT_SECRET` tem mínimo 32 caracteres
- [ ] `JWT_SECRET` foi gerado com `openssl rand -base64 32`
- [ ] Mesma `JWT_SECRET` em Auth Service e API Gateway
- [ ] Variáveis de ambiente não commitadas no Git
- [ ] `.env` está no `.gitignore`

### CORS
- [ ] `CORS_ORIGINS` configurado com URL exata do Vercel
- [ ] Testado no navegador (sem erros CORS)

### HTTPS
- [ ] Todos os serviços usando HTTPS (padrão no Vercel/Render)
- [ ] URLs começam com `https://`

---

## 📊 Monitoramento

### Logs
- [ ] Auth Service logs acessíveis no Render
- [ ] API Gateway logs acessíveis no Render
- [ ] Web Admin logs acessíveis no Vercel
- [ ] Sem erros críticos nos logs

### Performance
- [ ] Auth Service responde em < 5s (primeiro acesso pode demorar)
- [ ] API Gateway responde em < 5s
- [ ] Web Admin carrega em < 3s

---

## 📝 Documentação

### URLs Documentadas
- [ ] Web Admin URL anotada
- [ ] API Gateway URL anotada
- [ ] Auth Service URL anotada
- [ ] Swagger Docs URL anotada

### Credenciais
- [ ] Database URLs salvas com segurança
- [ ] JWT_SECRET salvo com segurança
- [ ] RabbitMQ credentials salvos (se aplicável)

---

## 🎉 Finalização

### Publicação
- [ ] Todos os testes passando
- [ ] Sem erros nos logs
- [ ] Performance aceitável
- [ ] Segurança verificada

### Comunicação
- [ ] URLs compartilhadas com time/stakeholders
- [ ] Documentação entregue
- [ ] Credenciais compartilhadas com segurança

---

## 🚨 Troubleshooting

### Se algo falhar:

1. **Build Failures:**
   - Verificar logs de build no Render/Vercel
   - Verificar se todas as dependências estão no package.json/requirements.txt

2. **Connection Errors:**
   - Verificar URLs de conexão (devem ser Internal URLs no Render)
   - Verificar variáveis de ambiente

3. **CORS Errors:**
   - Verificar `CORS_ORIGINS` no API Gateway
   - Deve incluir `https://` e URL exata

4. **Database Errors:**
   - Verificar se databases estão "Available"
   - Verificar connection strings
   - Verificar logs do serviço

5. **Authentication Errors:**
   - Verificar se `JWT_SECRET` é o mesmo em todos os serviços
   - Verificar formato do token JWT

---

## 📞 Suporte

- **Render Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **Projeto Issues:** https://github.com/SEU_USUARIO/microstack/issues

---

**Data do Deploy:** ___/___/______
**Deploy por:** _____________
**Status:** ⬜ Em progresso  ⬜ Completo  ⬜ Com problemas
