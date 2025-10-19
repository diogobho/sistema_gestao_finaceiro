# DuoFuturo - Sistema de Gestão Financeira

Plataforma completa de mentoria e coaching desenvolvida com Next.js 15, TypeScript e tecnologias modernas.

## 🚀 Funcionalidades

### 📊 Dashboard
- Visão geral financeira com gráficos interativos
- Métricas em tempo real de receitas, despesas e lucros
- Análise de desempenho mensal

### 👥 Gestão de Clientes
- Cadastro completo de clientes
- Controle de status (ativos, concluídos, pausados)
- Histórico de sessões e contratos
- Informações detalhadas de contato e empresa

### 💰 Gestão Financeira
- **Receitas**: Controle completo de entradas financeiras
- **Despesas**: Registro e categorização de saídas
- **Relatórios**: Análise detalhada de desempenho
- **Transações**: Histórico completo com filtros

### 📅 Gestão de Sessões
- Calendário interativo de sessões
- Agendamento de mentoria e coaching
- Controle de duração e modalidade
- Links de acesso para sessões online

### 👤 Administração
- Gestão de usuários e mentores
- Controle de acesso e permissões
- Configurações de taxas e comissões

### 🔗 Integrações
- Sincronização com Google Calendar
- Importação de pagamentos Eduzz
- API REST completa para integrações

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 15 com App Router
- **Linguagem**: TypeScript 5
- **Banco de Dados**: SQLite com Prisma ORM
- **Estilização**: Tailwind CSS + shadcn/ui
- **Componentes**: Lucide Icons
- **Estado**: Zustand + TanStack Query
- **Autenticação**: NextAuth.js v4
- **Gráficos**: Recharts
- **Data**: date-fns

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Git

## 🚀 Instalação Local

### 1. Clone o repositório
```bash
git clone https://github.com/SEU-USUARIO/duofuturo.git
cd duofuturo
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure o banco de dados
```bash
# Gere o Prisma Client
npx prisma generate

# Inicialize o banco de dados
npx prisma db push
```

### 4. Execute em modo de desenvolvimento
```bash
npm run dev
```

Acesse `http://localhost:3000` para visualizar a aplicação.

## 🌐 Implantação em Produção (VPS)

### Pré-requisitos da VPS
- Ubuntu 20.04+ ou CentOS 8+
- Node.js 18+
- PM2 (Process Manager)
- Nginx (opcional, para proxy reverso)
- Domínio configurado (opcional)

### Passo 1: Preparar o Servidor

```bash
# Atualize o sistema
sudo apt update && sudo apt upgrade -y

# Instale Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instale PM2 globalmente
sudo npm install -g pm2

# Instale Nginx (opcional)
sudo apt install nginx -y
```

### Passo 2: Configurar o Projeto

```bash
# Clone o repositório
git clone https://github.com/SEU-USUARIO/duofuturo.git
cd duofuturo

# Instale dependências
npm install --production

# Configure o banco de dados
npx prisma generate
npx prisma db push

# Construa a aplicação
npm run build
```

### Passo 3: Configurar Variáveis de Ambiente

Crie o arquivo `.env.production`:
```env
NODE_ENV=production
NEXTAUTH_URL=https://seu-dominio.com
NEXTAUTH_SECRET=seu-segredo-aqui

# Configurações do banco (se usar PostgreSQL em produção)
DATABASE_URL="file:./db/production.db"

# Outras variáveis necessárias
```

### Passo 4: Iniciar com PM2

Crie o arquivo `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: 'duofuturo',
    script: 'npm',
    args: 'start',
    cwd: '/caminho/para/duofuturo',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

Inicie a aplicação:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Passo 5: Configurar Nginx (Opcional)

Crie `/etc/nginx/sites-available/duofuturo`:
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Ative o site:
```bash
sudo ln -s /etc/nginx/sites-available/duofuturo /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Passo 6: Configurar SSL (Opcional)

```bash
# Instale Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtenha certificado SSL
sudo certbot --nginx -d seu-dominio.com
```

## 📁 Estrutura do Projeto

```
duofuturo/
├── prisma/
│   └── schema.prisma          # Schema do banco de dados
├── public/                    # Arquivos estáticos
├── src/
│   ├── app/                   # App Router (Next.js 13+)
│   │   ├── api/              # Rotas da API
│   │   ├── dashboard/        # Página principal
│   │   ├── clientes/         # Gestão de clientes
│   │   ├── receitas/         # Gestão de receitas
│   │   ├── despesas/         # Gestão de despesas
│   │   ├── sessoes/          # Gestão de sessões
│   │   └── relatorios/       # Relatórios
│   ├── components/
│   │   ├── ui/               # Componentes shadcn/ui
│   │   ├── forms/            # Formulários
│   │   ├── dashboard/        # Componentes do dashboard
│   │   └── layout/           # Componentes de layout
│   ├── lib/                  # Utilitários e configurações
│   └── types/                # Tipos TypeScript
├── package.json
├── tailwind.config.js
├── next.config.js
└── README.md
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento
npm run build        # Constrói para produção
npm run start        # Inicia servidor de produção
npm run lint         # Verifica código com ESLint

# Banco de Dados
npm run db:push      # Aplica schema ao banco
npm run db:studio    # Abre Prisma Studio
npm run db:generate  # Gera Prisma Client
```

## 🐛 Troubleshooting

### Problemas Comuns

1. **Erro de permissão no banco de dados**
   ```bash
   sudo chown -R $USER:$USER db/
   ```

2. **Porta 3000 em uso**
   ```bash
   sudo lsof -ti:3000 | xargs kill -9
   ```

3. **Rebuild necessário após mudanças**
   ```bash
   pm2 restart duofuturo
   ```

### Logs e Monitoramento

```bash
# Ver logs da aplicação
pm2 logs duofuturo

# Monitorar performance
pm2 monit

# Ver status
pm2 status
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Desenvolvido por

**Diogo Bortolozo** - Desenvolvimento completo do sistema

---

🚀 **DuoFuturo** - Transformando carreiras através de mentoria e coaching de excelência.