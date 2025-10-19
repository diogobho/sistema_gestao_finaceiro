# 🚀 Guia Rápido de Deploy - DuoFuturo

## 📋 Passos para Publicar no GitHub

### 1. Criar Repositório no GitHub
1. Acesse [GitHub](https://github.com)
2. Clique em "New repository"
3. Nome: `duofuturo`
4. Descrição: `Sistema de Gestão Financeira para Mentoria e Coaching`
5. Deixe público ou privado conforme preferir
6. **Não** adicione README, .gitignore ou license
7. Clique em "Create repository"

### 2. Conectar Local com Remoto
```bash
# Adicionar remote do GitHub
git remote add origin https://github.com/SEU-USUARIO/duofuturo.git

# Enviar para o GitHub
git push -u origin master
```

## 🌐 Deploy na VPS

### Passo 1: Acessar sua VPS
```bash
ssh root@SEU_IP_VPS
```

### Passo 2: Instalar Dependências
```bash
# Atualizar sistema
apt update && apt upgrade -y

# Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Instalar PM2
npm install -g pm2

# Instalar Git
apt install git -y
```

### Passo 3: Clonar Projeto
```bash
# Clonar repositório
git clone https://github.com/SEU-USUARIO/duofuturo.git
cd duofuturo

# Tornar script executável
chmod +x deploy.sh
```

### Passo 4: Executar Deploy Automático
```bash
# Executar script de deploy
./deploy.sh
```

### Passo 5: Configurar Firewall (Opcional)
```bash
# Liberar porta 3000
ufw allow 3000
ufw allow ssh
ufw enable
```

## 🎉 Acessar Sistema

Após o deploy, acesse:
- **Local**: `http://SEU_IP_VPS:3000`
- **Com domínio**: `http://seu-dominio.com:3000`

## 📊 Monitoramento

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs duofuturo

# Reiniciar aplicação
pm2 restart duofuturo

# Monitorar
pm2 monit
```

## 🔧 Configurações Adicionais

### Configurar Domínio com Nginx
1. Instalar Nginx: `apt install nginx -y`
2. Configurar virtual host apontando para `localhost:3000`
3. Reiniciar Nginx: `systemctl restart nginx`

### Configurar SSL
```bash
# Instalar Certbot
apt install certbot python3-certbot-nginx -y

# Obter certificado
certbot --nginx -d seu-dominio.com
```

## 🚨 Backup Automático

Adicione ao crontab para backup diário:
```bash
crontab -e
```

Adicione a linha:
```
0 2 * * * cp /caminho/duofuturo/db/production.db /backup/duofuturo-$(date +\%Y\%m\%d).db
```

---

**Sistema pronto para produção! 🎯**