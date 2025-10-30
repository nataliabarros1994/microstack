#!/bin/bash

# Script de Configuração para Deploy do MicroStack
# Execute: bash setup-deploy.sh

set -e

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║        🚀 Configuração de Deploy - MicroStack SaaS            ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 1. Verificar se está no diretório correto
if [ ! -f "package.json" ] && [ ! -d "services" ]; then
    echo -e "${RED}❌ Erro: Execute este script no diretório raiz do MicroStack${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Diretório correto${NC}"
echo ""

# 2. Inicializar Git se necessário
if [ ! -d ".git" ]; then
    echo "📦 Inicializando repositório Git..."
    git init
    git branch -M main
    echo -e "${GREEN}✓ Git inicializado${NC}"
else
    echo -e "${GREEN}✓ Git já inicializado${NC}"
fi
echo ""

# 3. Verificar arquivos necessários
echo "🔍 Verificando arquivos de configuração..."

FILES_TO_CHECK=(
    ".gitignore"
    "vercel.json"
    "render.yaml"
    "DEPLOY.md"
    "QUICK_DEPLOY.md"
)

for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓ $file${NC}"
    else
        echo -e "${RED}✗ $file (faltando)${NC}"
    fi
done
echo ""

# 4. Gerar JWT Secret forte
echo "🔑 Gerando JWT_SECRET..."
JWT_SECRET=$(openssl rand -base64 32)
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${YELLOW}IMPORTANTE: Salve este JWT_SECRET com segurança!${NC}"
echo ""
echo "JWT_SECRET=$JWT_SECRET"
echo ""
echo "Use este valor nas variáveis de ambiente de:"
echo "  • Auth Service (Render)"
echo "  • API Gateway (Render)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 5. Salvar em arquivo local (NÃO COMMITAR!)
cat > .env.production.local << EOF
# JWT Secret gerado em $(date)
# NÃO COMMITAR ESTE ARQUIVO!
JWT_SECRET=$JWT_SECRET
EOF

echo -e "${GREEN}✓ JWT_SECRET salvo em .env.production.local${NC}"
echo ""

# 6. Adicionar arquivos ao Git
echo "📝 Preparando commit inicial..."
git add .

# 7. Verificar se há algo para commitar
if git diff --staged --quiet; then
    echo -e "${YELLOW}⚠️  Nada para commitar (tudo já commitado)${NC}"
else
    git commit -m "chore: Configuração inicial para deploy" || true
    echo -e "${GREEN}✓ Commit criado${NC}"
fi
echo ""

# 8. Próximos passos
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Configuração completa!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1️⃣  Criar repositório no GitHub:"
echo "   https://github.com/new"
echo ""
echo "2️⃣  Fazer push do código:"
echo "   git remote add origin https://github.com/SEU_USUARIO/microstack.git"
echo "   git push -u origin main"
echo ""
echo "3️⃣  Deploy do Web Admin (Vercel):"
echo "   https://vercel.com/new"
echo ""
echo "4️⃣  Deploy dos Microserviços (Render):"
echo "   https://dashboard.render.com/select-repo"
echo ""
echo "📚 Consulte o guia completo: QUICK_DEPLOY.md"
echo ""
echo "🔑 JWT_SECRET salvo em: .env.production.local"
echo "   (NÃO COMPARTILHAR NO GIT!)"
echo ""
