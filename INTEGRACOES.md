# Sistema de Integrações - DuoFuturo

## 🚀 Visão Geral

O sistema DuoFuturo foi integrado com múltiplas ferramentas para automatizar e otimizar o processo de mentoria e coaching. Todas as integrações foram implementadas seguindo as melhores práticas de segurança e performance.

## 📋 Integrações Implementadas

### 1. 🤖 Inteligência Artificial - Zhipu AI

**Funcionalidades:**
- Geração de prompts para sessões de mentoria
- Criação de resumos automáticos
- Sugestão de próximos passos
- Definição de metas SMART

**API Endpoints:**
- `POST /api/ai/prompt` - Gerar prompts baseados no contexto
- `POST /api/ai/summary` - Gerar resumos de sessões

**Exemplo de Uso:**
```javascript
const response = await fetch('/api/ai/prompt', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId: 'session-id',
    type: 'session_prep',
    context: 'Foco em carreira e liderança'
  })
})
```

### 2. 📅 Google Calendar

**Funcionalidades:**
- Sincronização automática de sessões
- Criação de eventos com videoconferência
- Atualização em tempo real
- Lembretes automáticos

**API Endpoints:**
- `POST /api/google/calendar/sync` - Sincronizar calendário
- `POST /api/google/calendar/events` - Gerenciar eventos
- `PUT /api/google/calendar/events` - Sincronização em lote

**Exemplo de Uso:**
```javascript
const response = await fetch('/api/google/calendar/events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId: 'session-id',
    action: 'create'
  })
})
```

### 3. 📧 Gmail Service

**Funcionalidades:**
- Envio de emails automáticos
- Templates personalizados
- Notificações de pagamento
- Lembretes de sessão

**API Endpoints:**
- `POST /api/email/send` - Enviar email
- `PUT /api/notifications/email` - Email de boas-vindas
- `PATCH /api/notifications/email` - Confirmação de pagamento
- `GET /api/notifications/email` - Lembretes de sessão

**Templates Disponíveis:**
- Boas-vindas para novos clientes
- Confirmação de pagamento
- Lembretes de sessão (24h, 1h, pós-sessão)
- Notificações de pagamento atrasado

### 4. 💳 Eduzz - Pagamentos

**Funcionalidades:**
- Sincronização de vendas
- Importação de assinaturas
- Webhook para notificações
- Atualização automática de status

**API Endpoints:**
- `POST /api/eduzz/sync` - Sincronizar dados
- `POST /api/eduzz/webhook` - Receber webhooks

**Eventos do Webhook:**
- `sale_approved` - Venda aprovada
- `sale_cancelled` - Venda cancelada
- `subscription_created` - Assinatura criada
- `subscription_cancelled` - Assinatura cancelada
- `payment_delayed` - Pagamento atrasado

### 5. 📱 WhatsApp via N8N

**Funcionalidades:**
- Notificações automáticas
- Lembretes de sessão
- Alertas de pagamento
- Confirmações

**API Endpoints:**
- `POST /api/notifications/whatsapp` - Enviar mensagem
- `PUT /api/notifications/whatsapp` - Lembretes de sessão
- `PATCH /api/notifications/whatsapp` - Notificações de pagamento

**Exemplo de Mensagem:**
```
🗓️ Lembrete de Sessão - DuoFuturo

Olá, João! 👋

Gentileza lembrar que sua sessão de Mentoria está agendada para:

📅 Data: 20/01/2024
⏰ Horário: 11:00
👨‍🏫 Mentor: João Mentor
⏱️ Duração: 60 minutos

🔗 Link da sessão: https://zoom.us/j/...

Por favor, prepare-se com antecedência!

Atenciosamente,
Equipe DuoFuturo 🚀
```

### 6. ⏰ Scheduler - Automação

**Funcionalidades:**
- Verificação automática de lembretes
- Monitoramento de pagamentos atrasados
- Envio de notificações recorrentes
- Execução a cada 5 minutos

**Tipos de Lembretes:**
- **24 horas antes:** Email + WhatsApp
- **1 hora antes:** Email + WhatsApp
- **Pós-sessão:** Email de feedback
- **Pagamento atrasado:** WhatsApp automático

## 🔧 Configuração das Variáveis de Ambiente

```env
# Zhipu AI
ZHIPU_AI_API_KEY=sua-chave-api

# Google Services
GOOGLE_SERVICE_ACCOUNT_KEY={"type": "service_account", ...}

# Eduzz
EDUZZ_CLIENT_ID=seu-client-id
EDUZZ_SECRET=sua-secret

# Gmail
GMAIL_USER=seu-email@gmail.com
GMAIL_APP_PASSWORD=sua-app-password

# N8N
N8N_WHATSAPP_WEBHOOK_URL=https://seu-n8n.com/webhook/whatsapp
N8N_API_KEY=sua-api-key

# Contato
CONTACT_EMAIL=contato@duofuturo.com
SUPPORT_EMAIL=suporte@duofuturo.com
WEBSITE_URL=https://duofuturo.com
```

## 🏥 Health Check

**Endpoint:** `GET /api/health/integrations`

Retorna o status de todas as integrações:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "status": "healthy",
  "services": {
    "database": {
      "status": "healthy",
      "message": "Conexão com banco de dados OK"
    },
    "environment": {
      "status": "healthy",
      "message": "Todas as variáveis configuradas"
    }
  },
  "integrations": {
    "zhipuAI": {
      "status": "healthy",
      "message": "Conexão OK",
      "response": "OK para teste de conexão..."
    },
    "googleCalendar": {
      "status": "healthy",
      "message": "Conexão OK",
      "calendarsFound": 3
    }
  },
  "statistics": {
    "clients": 9,
    "sessions": 6,
    "financialRecords": 4
  }
}
```

## 📊 Banco de Dados - Schema Atualizado

### Novas Tabelas/Campos:

**Client:**
- `company`, `position`, `cpf`, `birthDate`
- `address`, `city`, `state`, `cep`
- `howMet`, `notes`, `metadata`

**Session:**
- `type`, `description`, `duration`
- `link`, `platform`
- `googleEventId`, `googleCalendarLink`
- `internalNotes`

**FinancialRecord:**
- `amount` (positivo/negativo)
- `method`, `externalId`, `source`
- `installments`, `currentInstallment`
- `metadata`

**SessionNote:**
- `content`, `type`
- Relacionamento com Session

**Notification:**
- `type`, `recipient`, `subject`
- `message`, `status`, `sentAt`
- `metadata`

## 🔄 Fluxo de Automação

### 1. Nova Sessão Criada:
```
Sessão Criada → Google Calendar → Email/WhatsApp (24h) → Email/WhatsApp (1h) → Email (Pós-sessão)
```

### 2. Pagamento Recebido (Eduzz):
```
Webhook Eduzz → Atualiza BD → Email Confirmação → Cliente Atualizado
```

### 3. Pagamento Atrasado:
```
Scheduler Detecta → WhatsApp Alerta → Email Notificação → Atualiza Status
```

### 4. Novo Cliente:
```
Cliente Criado → Email Boas-vindas → WhatsApp Opcional → Prepara Primeira Sessão
```

## 🛡️ Segurança

### Autenticação:
- NextAuth.js para gerenciamento de sessão
- Tokens JWT para APIs
- Rate limiting em endpoints sensíveis

### Validação:
- Assinatura de webhooks (Eduzz)
- Validação de inputs em todos os endpoints
- Sanitização de dados

### Criptografia:
- Senhas hasheadas com bcrypt
- Dados sensíveis criptografados no BD
- HTTPS obrigatório em produção

## 📈 Monitoramento

### Logs:
- Todos os eventos registrados
- Erros com stack trace
- Performance metrics

### Alertas:
- Falha em integrações
- Pagamentos atrasados
- Sessões não confirmadas

### Dashboard:
- Status das integrações em tempo real
- Estatísticas de uso
- Métricas de performance

## 🚀 Próximos Passos

1. **Dashboard Analytics:** Métricas detalhadas de uso
2. **Mobile App:** Aplicativo para clientes
3. **Advanced AI:** Mais modelos de IA
4. **Multi-language:** Suporte a outros idiomas
5. **API Pública:** Para integrações de terceiros

---

## 📞 Suporte

Para dúvidas ou problemas com as integrações:

- **Email:** suporte@duofuturo.com
- **Documentação:** https://docs.duofuturo.com
- **Status:** https://status.duofuturo.com

---

*DuoFuturo - Desenvolvendo o Futuro Hoje* 🚀