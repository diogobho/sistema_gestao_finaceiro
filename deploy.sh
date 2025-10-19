#!/bin/bash

# Script de Deploy para Produção - DuoFuturo
# Desenvolvido por Diogo Bortolozo

echo "🚀 Iniciando deploy do DuoFuturo para produção..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar se comando foi executado com sucesso
check_success() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1${NC}"
    else
        echo -e "${RED}❌ $1${NC}"
        exit 1
    fi
}

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json não encontrado. Execute este script na raiz do projeto.${NC}"
    exit 1
fi

echo -e "${YELLOW}📦 Instalando dependências...${NC}"
npm ci --production
check_success "Dependências instaladas"

echo -e "${YELLOW}🗄️ Configurando banco de dados...${NC}"
npx prisma generate
check_success "Prisma Client gerado"

npx prisma db push
check_success "Banco de dados configurado"

echo -e "${YELLOW}🏗️ Construindo aplicação...${NC}"
npm run build
check_success "Aplicação construída"

echo -e "${YELLOW}📁 Criando diretórios de logs...${NC}"
mkdir -p logs
check_success "Diretórios de logs criados"

echo -e "${YELLOW}🔄 Iniciando/reiniciando aplicação com PM2...${NC}"
pm2 reload ecosystem.config.js --env production
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️ Aplicação não encontrada, iniciando nova instância...${NC}"
    pm2 start ecosystem.config.js --env production
fi
check_success "Aplicação iniciada com PM2"

echo -e "${YELLOW}💾 Salvando configuração PM2...${NC}"
pm2 save
check_success "Configuração PM2 salva"

echo -e "${YELLOW}🔧 Configurando PM2 para startup automático...${NC}"
pm2 startup | grep -E '^sudo' | sh
check_success "PM2 configurado para startup automático"

echo -e "${GREEN}🎉 Deploy concluído com sucesso!${NC}"
echo -e "${GREEN}📊 Status da aplicação:${NC}"
pm2 status

echo -e "${GREEN}📝 Logs disponíveis em:${NC}"
echo -e "   - Erros: pm2 logs duofuturo --err"
echo -e "   - Output: pm2 logs duofuturo --out"
echo -e "   - Completo: pm2 logs duofuturo"

echo -e "${GREEN}🌐 Aplicação rodando em: http://localhost:3000${NC}"