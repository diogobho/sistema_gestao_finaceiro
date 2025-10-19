import { db } from '@/lib/db';
import { GmailService } from '@/lib/services/gmail';
import { sendWhatsAppNotification } from '@/app/api/notifications/whatsapp/route';

export class SchedulerService {
  private static instance: SchedulerService;
  private intervalId: NodeJS.Timeout | null = null;

  private constructor() {}

  static getInstance(): SchedulerService {
    if (!SchedulerService.instance) {
      SchedulerService.instance = new SchedulerService();
    }
    return SchedulerService.instance;
  }

  start() {
    if (this.intervalId) {
      console.log('Scheduler já está rodando');
      return;
    }

    console.log('Iniciando scheduler de notificações...');
    
    // Executar a cada 5 minutos
    this.intervalId = setInterval(async () => {
      await this.checkAndSendReminders();
      await this.checkOverduePayments();
    }, 5 * 60 * 1000); // 5 minutos

    // Executar imediatamente na inicialização
    this.checkAndSendReminders();
    this.checkOverduePayments();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Scheduler parado');
    }
  }

  private async checkAndSendReminders() {
    try {
      const now = new Date();
      
      // Lembretes de 24 horas
      const tomorrow24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const sessions24h = await db.session.findMany({
        where: {
          date: {
            gte: new Date(tomorrow24h.setHours(0, 0, 0, 0)),
            lt: new Date(tomorrow24h.setHours(23, 59, 59, 999))
          },
          status: 'SCHEDULED'
        },
        include: {
          client: true,
          mentor: true
        }
      });

      for (const session of sessions24h) {
        await this.sendSessionReminder(session, '24h');
      }

      // Lembretes de 1 hora
      const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
      const sessions1h = await db.session.findMany({
        where: {
          date: {
            gte: new Date(in1Hour.setMinutes(in1Hour.getMinutes() - 5)),
            lt: new Date(in1Hour.setMinutes(in1Hour.getMinutes() + 5))
          },
          status: 'SCHEDULED'
        },
        include: {
          client: true,
          mentor: true
        }
      });

      for (const session of sessions1h) {
        await this.sendSessionReminder(session, '1h');
      }

      // Sessões que acabaram de terminar (feedback)
      const recentlyFinished = new Date(now.getTime() - 30 * 60 * 1000);
      const sessionsFinished = await db.session.findMany({
        where: {
          date: {
            gte: new Date(recentlyFinished.setMinutes(recentlyFinished.getMinutes() - 30)),
            lt: new Date(recentlyFinished.setMinutes(recentlyFinished.getMinutes() + 30))
          },
          status: 'COMPLETED'
        },
        include: {
          client: true,
          mentor: true
        }
      });

      for (const session of sessionsFinished) {
        await this.sendSessionReminder(session, 'post');
      }

    } catch (error) {
      console.error('Erro ao verificar lembretes de sessão:', error);
    }
  }

  private async sendSessionReminder(session: any, type: string) {
    try {
      // Verificar se já foi enviada notificação para esta sessão
      const existingNotification = await db.notification.findFirst({
        where: {
          type: 'EMAIL',
          recipient: session.client.email,
          metadata: {
            path: ['sessionId'],
            equals: session.id
          },
          metadata: {
            path: ['reminderType'],
            equals: type
          }
        }
      });

      if (existingNotification) {
        return; // Já foi enviada
      }

      const gmailService = new GmailService();
      let subject = '';
      let message = '';

      switch (type) {
        case '24h':
          subject = `Lembrete: Sua sessão amanhã - DuoFuturo`;
          message = this.generate24HourEmailMessage(session);
          break;
        case '1h':
          subject = `Sua sessão começa em 1 hora - DuoFuturo`;
          message = this.generate1HourEmailMessage(session);
          break;
        case 'post':
          subject = `Obrigado pela sessão! - DuoFuturo`;
          message = this.generatePostSessionEmailMessage(session);
          break;
      }

      // Enviar email
      await gmailService.sendEmail({
        to: session.client.email,
        subject: subject,
        message: message,
        type: 'session_reminder'
      });

      // Registrar notificação
      await db.notification.create({
        data: {
          type: 'EMAIL',
          recipient: session.client.email,
          subject: subject,
          message: message,
          status: 'SENT',
          sentAt: new Date(),
          clientId: session.clientId,
          metadata: {
            sessionId: session.id,
            reminderType: type
          }
        }
      });

      // Enviar WhatsApp se tiver telefone
      if (session.client.phone) {
        const whatsappMessage = this.generateWhatsAppMessage(session, type);
        await sendWhatsAppNotification({
          type: 'session_reminder',
          recipient: session.client.phone,
          message: whatsappMessage,
          metadata: {
            sessionId: session.id,
            reminderType: type
          }
        });
      }

      console.log(`Lembrete ${type} enviado para sessão ${session.id}`);

    } catch (error) {
      console.error(`Erro ao enviar lembrete ${type} para sessão ${session.id}:`, error);
    }
  }

  private async checkOverduePayments() {
    try {
      const now = new Date();
      const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

      const overduePayments = await db.financialRecord.findMany({
        where: {
          type: 'RECEITA',
          status: 'PENDING',
          date: {
            lt: fiveDaysAgo
          },
          metadata: {
            path: ['whatsappNotificationSent'],
            equals: false
          }
        },
        include: {
          client: true
        }
      });

      for (const payment of overduePayments) {
        await this.sendPaymentDelayNotification(payment);
      }

    } catch (error) {
      console.error('Erro ao verificar pagamentos atrasados:', error);
    }
  }

  private async sendPaymentDelayNotification(payment: any) {
    try {
      if (!payment.client?.phone) {
        return;
      }

      const message = `⚠️ *Pagamento Atrasado - DuoFuturo*\n\n` +
        `Olá, ${payment.client.name}! 👋\n\n` +
        `Identificamos que seu pagamento está atrasado:\n\n` +
        `📋 *Descrição*: ${payment.description}\n` +
        `💰 *Valor*: R$ ${payment.amount.toFixed(2)}\n` +
        `📅 *Vencimento*: ${payment.date.toLocaleDateString('pt-BR')}\n\n` +
        `Por favor, regularize sua situação o quanto antes para continuar com acesso aos nossos serviços.\n\n` +
        `🔗 *Para pagar*: Acesse sua área de membro ou entre em contato conosco.\n\n` +
        `Dúvidas? Podemos ajudar!\n\n` +
        `Atenciosamente,\nEquipe DuoFuturo 🚀`;

      await sendWhatsAppNotification({
        type: 'payment_delayed',
        recipient: payment.client.phone,
        message: message,
        metadata: {
          financeId: payment.id,
          amount: payment.amount,
          dueDate: payment.date,
          description: payment.description
        }
      });

      // Atualizar metadata para não enviar novamente
      await db.financialRecord.update({
        where: { id: payment.id },
        data: {
          metadata: {
            ...payment.metadata,
            whatsappNotificationSent: true,
            whatsappNotificationSentAt: new Date()
          }
        }
      });

      // Registrar notificação
      await db.notification.create({
        data: {
          type: 'WHATSAPP',
          recipient: payment.client.phone,
          message: message,
          status: 'SENT',
          sentAt: new Date(),
          clientId: payment.clientId,
          metadata: {
            financeId: payment.id,
            type: 'payment_delayed'
          }
        }
      });

      console.log(`Notificação de pagamento atrasado enviada para ${payment.client.name}`);

    } catch (error) {
      console.error('Erro ao enviar notificação de pagamento atrasado:', error);
    }
  }

  private generate24HourEmailMessage(session: any): string {
    const sessionDate = session.date.toLocaleDateString('pt-BR');
    const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    return `Olá, ${session.client.name}!

Este é um lembrete gentil sobre sua sessão de ${session.type} amanhã.

📅 DETALHES DA SESSÃO:
• Data: ${sessionDate}
• Horário: ${sessionTime}
• Mentor: ${session.mentor.name}
• Duração: ${session.duration} minutos
${session.link ? `• Link: ${session.link}` : ''}

📝 DICAS PARA PREPARAÇÃO:
• Pense sobre seus objetivos para esta sessão
• Prepare suas perguntas e tópicos
• Teste sua conexão com antecedência
• Esteja em um ambiente tranquilo

Estamos ansiosos por esta sessão produtiva!

Atenciosamente,
Equipe DuoFuturo 🚀`;
  }

  private generate1HourEmailMessage(session: any): string {
    const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    return `Olá, ${session.client.name}!

Sua sessão de ${session.type} começa em 1 hora!

⏰ HORÁRIO: ${sessionTime}
👨‍🏫 MENTOR: ${session.mentor.name}
${session.link ? `🔗 LINK: ${session.link}` : ''}

Prepare-se para uma sessão produtiva!

Atenciosamente,
Equipe DuoFuturo 🚀`;
  }

  private generatePostSessionEmailMessage(session: any): string {
    return `Olá, ${session.client.name}!

Esperamos que tenha sido uma sessão produtiva de ${session.type} com ${session.mentor.name}.

🎯 PRÓXIMOS PASSOS:
• Revise suas anotações da sessão
• Implemente as ações combinadas
• Reflita sobre seus principais aprendizados
• Agende sua próxima sessão

💡 DICA EXTRA:
Dedique 15 minutos hoje para organizar suas ideias e criar um plano de ação baseado na sessão.

Para agendar sua próxima sessão ou tirar dúvidas, entre em contato conosco.

Parabéns pelo seu compromisso com o desenvolvimento!

Atenciosamente,
Equipe DuoFuturo 🚀`;
  }

  private generateWhatsAppMessage(session: any, type: string): string {
    const sessionDate = session.date.toLocaleDateString('pt-BR');
    const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    switch (type) {
      case '24h':
        return `🗓️ *Lembrete de Sessão - DuoFuturo*\n\n` +
          `Olá, ${session.client.name}! 👋\n\n` +
          `Gentileza lembrar que sua sessão de ${session.type} está agendada para:\n\n` +
          `📅 *Data*: ${sessionDate}\n` +
          `⏰ *Horário*: ${sessionTime}\n` +
          `👨‍🏫 *Mentor*: ${session.mentor.name}\n` +
          `⏱️ *Duração*: ${session.duration} minutos\n\n` +
          `🔗 *Link da sessão*: ${session.link || 'Será enviado em breve'}\n\n` +
          `Por favor, prepare-se com antecedência e teste sua conexão.\n\n` +
          `Atenciosamente,\nEquipe DuoFuturo 🚀`;

      case '1h':
        return `⏰ *Lembrete Imediato - DuoFuturo*\n\n` +
          `Olá, ${session.client.name}! 👋\n\n` +
          `Sua sessão de ${session.type} começa em 1 hora!\n\n` +
          `⏰ *Horário*: ${sessionTime}\n` +
          `👨‍🏫 *Mentor*: ${session.mentor.name}\n\n` +
          `🔗 *Link da sessão*: ${session.link || 'Será enviado em breve'}\n\n` +
          `Estamos aguardando você!\n\n` +
          `Equipe DuoFuturo 🚀`;

      case 'post':
        return `✅ *Feedback da Sessão - DuoFuturo*\n\n` +
          `Olá, ${session.client.name}! 👋\n\n` +
          `Esperamos que tenha sido uma sessão produtiva de ${session.type} com ${session.mentor.name}.\n\n` +
          `📝 *Próximos passos*:\n` +
          `• Revise suas anotações\n` +
          `• Implemente as ações combinadas\n` +
          `• Agende sua próxima sessão\n\n` +
          `💡 *Dica*: Dedique alguns minutos hoje para refletir sobre os principais aprendizados da sessão.\n\n` +
          `Parabéns pelo seu compromisso com o desenvolvimento! 🎯\n\n` +
          `Atenciosamente,\nEquipe DuoFuturo 🚀`;

      default:
        return '';
    }
  }
}