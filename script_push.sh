#!/bin/bash

# Script de Push para GitHub - Sistema Gestão Financeira
# Execute este script localmente para enviar ao repositório público

echo "🚀 Iniciando push do Sistema Gestão Financeira..."
echo "📋 Repositório: https://github.com/diogobho/sistema_gestao_finaceiro.git"
echo ""

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json não encontrado. Execute este script na raiz do projeto.${NC}"
    exit 1
fi

echo -e "${YELLOW}📊 Status atual do repositório:${NC}"
git status

echo -e "${YELLOW}📝 Commits que serão enviados:${NC}"
git log --oneline -8

echo -e "${YELLOW}⚙️ Configurando credenciais Git...${NC}"
git config user.name "Diogo Bortolozo"
git config user.email "diogobho@gmail.com"

echo -e "${YELLOW}🔗 Configurando repositório remoto...${NC}"
git remote add origin https://github.com/diogobho/sistema_gestao_finaceiro.git 2>/dev/null || true
git remote set-url origin https://github.com/diogobho/sistema_gestao_finaceiro.git

echo -e "${YELLOW}📡 Enviando código para GitHub...${NC}"
echo "📝 Será solicitado usuário e senha/token"
echo ""

# Fazer push
git push -u origin master

if [ $? -eq 0 ]; then
    echo -e "${GREEN}🎉 SUCESSO! Sistema publicado no GitHub!${NC}"
    echo -e "${GREEN}🌐 Acesse: https://github.com/diogobho/sistema_gestao_finaceiro${NC}"
    echo ""
    echo -e "${GREEN}📋 Próximos passos:${NC}"
    echo "1. Verifique os arquivos no GitHub"
    echo "2. Faça o deploy na sua VPS com: git clone https://github.com/diogobho/sistema_gestao_finaceiro.git"
    echo "3. Execute: cd sistema_gestao_finaceiro && chmod +x deploy.sh && ./deploy.sh"
    echo "4. Acesse seu sistema em: http://SEU_IP_VPS:3000"
else
    echo -e "${RED}❌ Erro ao fazer push. Verifique suas credenciais.${NC}"
    echo -e "${YELLOW}💡 Dica: Use Personal Access Token do GitHub${NC}"
    echo "1. Acesse: https://github.com/settings/tokens"
    echo "2. Crie token com scope 'repo'"
    echo "3. Use o token como senha"
fi