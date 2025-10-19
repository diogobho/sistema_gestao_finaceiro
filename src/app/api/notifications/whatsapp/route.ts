import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { type, recipient, message, metadata } = await request.json();

    if (!type || !recipient || !message) {
      return NextResponse.json(
        { error: 'Tipo, destinatário e mensagem são obrigatórios' },
        { status: 400 }
      );
    }

    // Enviar notificação via webhook do n8n
    const result = await sendWhatsAppNotification({
      type,
      recipient,
      message,
      metadata
    });

    // Registrar notificação no banco
    await db.notification.create({
      data: {
        type: 'WHATSAPP',
        recipient: recipient,
        message: message,
        status: result.success ? 'SENT' : 'FAILED',
        sentAt: new Date(),
        metadata: {
          ...metadata,
          n8nResponse: result.response
        }
      }
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error('Erro ao enviar notificação WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar notificação WhatsApp' },
      { status: 500 }
    );
  }
}

async function sendWhatsAppNotification(data: {
  type: string;
  recipient: string;
  message: string;
  metadata?: any;
}) {
  try {
    const n8nWebhookUrl = process.env.N8N_WHATSAPP_WEBHOOK_URL;
    
    if (!n8nWebhookUrl) {
      throw new Error('URL do webhook n8n não configurada');
    }

    const payload = {
      to: data.recipient,
      message: data.message,
      type: data.type,
      timestamp: new Date().toISOString(),
      ...data.metadata
    };

    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.N8N_API_KEY || ''}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Erro ao enviar WhatsApp: ${response.statusText}`);
    }

    const responseData = await response.json();

    return {
      success: true,
      response: responseData
    };

  } catch (error) {
    console.error('Erro ao enviar notificação WhatsApp:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Função para enviar lembretes de sessão
export async function PUT(request: NextRequest) {
  try {
    const { sessionId, reminderType } = await request.json();

    if (!sessionId || !reminderType) {
      return NextResponse.json(
        { error: 'ID da sessão e tipo de lembrete são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar informações da sessão
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: {
        client: true,
        mentor: true
      }
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Sessão não encontrada' },
        { status: 404 }
      );
    }

    // Gerar mensagem baseada no tipo de lembrete
    let message = '';
    
    switch (reminderType) {
      case '24h':
        message = generate24HourReminder(session);
        break;
      case '1h':
        message = generate1HourReminder(session);
        break;
      case 'post_session':
        message = generatePostSessionMessage(session);
        break;
      default:
        return NextResponse.json(
          { error: 'Tipo de lembrete inválido' },
          { status: 400 }
        );
    }

    // Enviar notificação
    const result = await sendWhatsAppNotification({
      type: 'session_reminder',
      recipient: session.client.phone,
      message: message,
      metadata: {
        sessionId: sessionId,
        reminderType: reminderType,
        clientName: session.client.name,
        mentorName: session.mentor.name,
        sessionDate: session.date,
        sessionType: session.type
      }
    });

    return NextResponse.json({
      success: result.success,
      message: result.success ? 'Lembrete enviado com sucesso' : 'Erro ao enviar lembrete',
      data: result.response
    });

  } catch (error) {
    console.error('Erro ao enviar lembrete:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar lembrete de sessão' },
      { status: 500 }
    );
  }
}

function generate24HourReminder(session: any): string {
  const sessionDate = session.date.toLocaleDateString('pt-BR');
  const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return `🗓️ *Lembrete de Sessão - DuoFuturo*\n\n` +
    `Olá, ${session.client.name}! 👋\n\n` +
    `Gentileza lembrar que sua sessão de ${session.type} está agendada para:\n\n` +
    `📅 *Data*: ${sessionDate}\n` +
    `⏰ *Horário*: ${sessionTime}\n` +
    `👨‍🏫 *Mentor*: ${session.mentor.name}\n` +
    `⏱️ *Duração*: ${session.duration} minutos\n\n` +
    `🔗 *Link da sessão*: ${session.link || 'Será enviado em breve'}\n\n` +
    `Por favor, prepare-se com antecedência e teste sua conexão.\n\n` +
    `Dúvidas? Entre em contato conosco.\n\n` +
    `Atenciosamente,\nEquipe DuoFuturo 🚀`;
}

function generate1HourReminder(session: any): string {
  const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return `⏰ *Lembrete Imediato - DuoFuturo*\n\n` +
    `Olá, ${session.client.name}! 👋\n\n` +
    `Sua sessão de ${session.type} começa em 1 hora!\n\n` +
    `⏰ *Horário*: ${sessionTime}\n` +
    `👨‍🏫 *Mentor*: ${session.mentor.name}\n\n` +
    `🔗 *Link da sessão*: ${session.link || 'Será enviado em breve'}\n\n` +
    `Estamos aguardando você!\n\n` +
    `Equipe DuoFuturo 🚀`;
}

function generatePostSessionMessage(session: any): string {
  return `✅ *Feedback da Sessão - DuoFuturo*\n\n` +
    `Olá, ${session.client.name}! 👋\n\n` +
    `Esperamos que tenha sido uma sessão produtiva de ${session.type} com ${session.mentor.name}.\n\n` +
    `📝 *Próximos passos*:\n` +
    `• Revise suas anotações\n` +
    `• Implemente as ações combinadas\n` +
    `• Agende sua próxima sessão\n\n` +
    `💡 *Dica*: Dedique alguns minutos hoje para refletir sobre os principais aprendizados da sessão.\n\n` +
    `Para agendar sua próxima sessão ou tirar dúvidas, entre em contato conosco.\n\n` +
    `Parabéns pelo seu compromisso com o desenvolvimento! 🎯\n\n` +
    `Atenciosamente,\nEquipe DuoFuturo 🚀`;
}

// Enviar notificação de pagamento atrasado
export async function PATCH(request: NextRequest) {
  try {
    const { financeId } = await request.json();

    if (!financeId) {
      return NextResponse.json(
        { error: 'ID da transação financeira é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar informações da transação
    const finance = await db.finance.findUnique({
      where: { id: financeId },
      include: {
        client: true
      }
    });

    if (!finance) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    if (!finance.client?.phone) {
      return NextResponse.json(
        { error: 'Cliente não possui telefone cadastrado' },
        { status: 400 }
      );
    }

    // Gerar mensagem de pagamento atrasado
    const message = `⚠️ *Pagamento Atrasado - DuoFuturo*\n\n` +
      `Olá, ${finance.client.name}! 👋\n\n` +
      `Identificamos que seu pagamento está atrasado:\n\n` +
      `📋 *Descrição*: ${finance.description}\n` +
      `💰 *Valor*: R$ ${finance.amount.toFixed(2)}\n` +
      `📅 *Vencimento*: ${finance.date.toLocaleDateString('pt-BR')}\n\n` +
      `Por favor, regularize sua situação o quanto antes para continuar com acesso aos nossos serviços.\n\n` +
      `🔗 *Para pagar*: Acesse sua área de membro ou entre em contato conosco.\n\n` +
      `Dúvidas? Podemos ajudar!\n\n` +
      `Atenciosamente,\nEquipe DuoFuturo 🚀`;

    // Enviar notificação
    const result = await sendWhatsAppNotification({
      type: 'payment_delayed',
      recipient: finance.client.phone,
      message: message,
      metadata: {
        financeId: financeId,
        amount: finance.amount,
        dueDate: finance.date,
        description: finance.description
      }
    });

    // Atualizar status da notificação
    if (result.success) {
      await db.finance.update({
        where: { id: financeId },
        data: {
          metadata: {
            ...finance.metadata,
            whatsappNotificationSent: true,
            whatsappNotificationSentAt: new Date()
          }
        }
      });
    }

    return NextResponse.json({
      success: result.success,
      message: result.success ? 'Notificação de pagamento enviada' : 'Erro ao enviar notificação',
      data: result.response
    });

  } catch (error) {
    console.error('Erro ao enviar notificação de pagamento:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar notificação de pagamento' },
      { status: 500 }
    );
  }
}