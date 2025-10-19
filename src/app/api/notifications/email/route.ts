import { NextRequest, NextResponse } from 'next/server';
import { GmailService } from '@/lib/services/gmail';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { type, recipient, subject, message, metadata } = await request.json();

    if (!type || !recipient || !subject || !message) {
      return NextResponse.json(
        { error: 'Tipo, destinatário, assunto e mensagem são obrigatórios' },
        { status: 400 }
      );
    }

    // Enviar email usando Gmail Service
    const gmailService = new GmailService();
    const result = await gmailService.sendEmail({
      to: recipient,
      subject: subject,
      message: message,
      type: type
    });

    // Registrar email no banco
    await db.notification.create({
      data: {
        type: 'EMAIL',
        recipient: recipient,
        message: message,
        status: result.success ? 'SENT' : 'FAILED',
        sentAt: new Date(),
        metadata: {
          subject: subject,
          type: type,
          ...metadata,
          gmailResponse: result.response
        }
      }
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error('Erro ao enviar email:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar email' },
      { status: 500 }
    );
  }
}

// Enviar email de boas-vindas
export async function PUT(request: NextRequest) {
  try {
    const { clientId } = await request.json();

    if (!clientId) {
      return NextResponse.json(
        { error: 'ID do cliente é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar informações do cliente
    const client = await db.client.findUnique({
      where: { id: clientId },
      include: {
        mentor: true
      }
    });

    if (!client) {
      return NextResponse.json(
        { error: 'Cliente não encontrado' },
        { status: 404 }
      );
    }

    // Gerar email de boas-vindas
    const { subject, message } = generateWelcomeEmail(client);

    // Enviar email
    const gmailService = new GmailService();
    const result = await gmailService.sendEmail({
      to: client.email,
      subject: subject,
      message: message,
      type: 'welcome'
    });

    // Atualizar status do cliente
    if (result.success) {
      await db.client.update({
        where: { id: clientId },
        data: {
          metadata: {
            ...client.metadata,
            welcomeEmailSent: true,
            welcomeEmailSentAt: new Date()
          }
        }
      });
    }

    return NextResponse.json({
      success: result.success,
      message: result.success ? 'Email de boas-vindas enviado' : 'Erro ao enviar email',
      data: result.response
    });

  } catch (error) {
    console.error('Erro ao enviar email de boas-vindas:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar email de boas-vindas' },
      { status: 500 }
    );
  }
}

function generateWelcomeEmail(client: any): { subject: string; message: string } {
  const subject = `Bem-vindo(a) ao DuoFuturo, ${client.name}! 🚀`;

  const message = `Olá, ${client.name}!

Seja muito bem-vindo(a) à plataforma DuoFuturo! Estamos felizes em ter você conosco nesta jornada de desenvolvimento e crescimento.

🎯 SOBRE A SUA JORNADA CONOSCO:

Você está dando um passo importante em direção ao seu desenvolvimento profissional e pessoal. Nossa missão é apoiá-lo(a) a alcançar seus objetivos através de mentoria e coaching de alta qualidade.

👨‍🏫 SEU MENTOR:

${client.mentor ? `${client.mentor.name} será seu mentor dedicado.` : 'Em breve atribuiremos um mentor dedicado para você.'}

📅 PRÓXIMOS PASSOS:

1. **Agende sua primeira sessão**: Entre em contato para agendar sua sessão inicial
2. **Defina seus objetivos**: Pense sobre o que você gostaria de alcançar
3. **Prepare-se**: Esteja aberto(a) para novas aprendizagens e descobertas

💡 DICAS PARA APROVEITAR AO MÁXIMO:

• Seja transparente sobre seus desafios e objetivos
• Participe ativamente das sessões
• Implemente as ações combinadas
• Mantenha-se comprometido(a) com seu desenvolvimento

📞 PRECISA DE AJUDA?

Estamos aqui para ajudar! Entre em contato conosco:
• Email: ${process.env.CONTACT_EMAIL || 'contato@duofuturo.com'}
• Telefone: ${process.env.CONTACT_PHONE || '(11) 99999-9999'}

🌟 NOSSA MISSÃO:

A DuoFuturo existe para transformar vidas através do desenvolvimento humano e profissional. Acreditamos no seu potencial e estamos comprometidos com o seu sucesso.

Seja bem-vindo(a) a esta comunidade de crescimento e aprendizado!

Atenciosamente,
Equipe DuoFuturo 🚀

---
DuoFuturo - Desenvolvendo o Futuro Hoje
${process.env.WEBSITE_URL || 'https://duofuturo.com'}`;

  return { subject, message };
}

// Enviar email de confirmação de pagamento
export async function PATCH(request: NextRequest) {
  try {
    const { financeId } = await request.json();

    if (!financeId) {
      return NextResponse.json(
        { error: 'ID da transação é obrigatório' },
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

    if (!finance.client) {
      return NextResponse.json(
        { error: 'Transação não possui cliente associado' },
        { status: 400 }
      );
    }

    // Gerar email de confirmação
    const { subject, message } = generatePaymentConfirmationEmail(finance);

    // Enviar email
    const gmailService = new GmailService();
    const result = await gmailService.sendEmail({
      to: finance.client.email,
      subject: subject,
      message: message,
      type: 'payment_confirmation'
    });

    // Atualizar status da transação
    if (result.success) {
      await db.finance.update({
        where: { id: financeId },
        data: {
          metadata: {
            ...finance.metadata,
            confirmationEmailSent: true,
            confirmationEmailSentAt: new Date()
          }
        }
      });
    }

    return NextResponse.json({
      success: result.success,
      message: result.success ? 'Email de confirmação enviado' : 'Erro ao enviar email',
      data: result.response
    });

  } catch (error) {
    console.error('Erro ao enviar email de confirmação:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar email de confirmação' },
      { status: 500 }
    );
  }
}

function generatePaymentConfirmationEmail(finance: any): { subject: string; message: string } {
  const subject = `Confirmação de Pagamento - DuoFuturo`;

  const message = `Olá, ${finance.client.name}!

Recebemos e confirmamos seu pagamento com sucesso! 🎉

📋 DETALHES DO PAGAMENTO:

• Descrição: ${finance.description}
• Valor: R$ ${finance.amount.toFixed(2)}
• Data: ${finance.date.toLocaleDateString('pt-BR')}
• Status: Confirmado ✅
• Método: ${finance.method}

✅ O QUE ACONTECE AGORA:

Seu pagamento foi processado com sucesso e você já tem acesso garantido aos nossos serviços.

${finance.category === 'ASSINATURA' ? 
  `• Sua assinatura está ativa e renovará automaticamente
   • Você receberá um lembrete antes da próxima cobrança
   • Pode cancelar a qualquer momento através do seu painel` :
  `• Seu acesso está liberado para o período contratado
   • Você receberá instruções por email sobre como começar`
}

📄 NOTA FISCAL:

Sua nota fiscal será emitida e enviada para este email em até 48 horas úteis.

❓ PRECISA DE AJUDA?

Se tiver alguma dúvida sobre seu pagamento ou serviços, entre em contato:
• Email: ${process.env.SUPPORT_EMAIL || 'suporte@duofuturo.com'}
• Telefone: ${process.env.SUPPORT_PHONE || '(11) 99999-9999'}

🙏 AGRADECEMOS SUA CONFIANÇA!

Agradecemos por escolher a DuoFuturo para seu desenvolvimento. Estamos comprometidos em oferecer a melhor experiência possível.

Um abraço,
Equipe DuoFuturo 🚀

---
DuoFuturo - Desenvolvendo o Futuro Hoje
${process.env.WEBSITE_URL || 'https://duofuturo.com'}`;

  return { subject, message };
}

// Enviar email de lembrete de sessão
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const reminderType = searchParams.get('type'); // '24h', '1h', 'post'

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

    // Gerar email de lembrete
    const { subject, message } = generateSessionReminderEmail(session, reminderType);

    // Enviar email
    const gmailService = new GmailService();
    const result = await gmailService.sendEmail({
      to: session.client.email,
      subject: subject,
      message: message,
      type: 'session_reminder'
    });

    return NextResponse.json({
      success: result.success,
      message: result.success ? 'Email de lembrete enviado' : 'Erro ao enviar email',
      data: result.response
    });

  } catch (error) {
    console.error('Erro ao enviar email de lembrete:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar email de lembrete' },
      { status: 500 }
    );
  }
}

function generateSessionReminderEmail(session: any, reminderType: string): { subject: string; message: string } {
  const sessionDate = session.date.toLocaleDateString('pt-BR');
  const sessionTime = session.date.toLocaleTimeString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  let subject = '';
  let message = '';

  switch (reminderType) {
    case '24h':
      subject = `Lembrete: Sua sessão amanhã - DuoFuturo`;
      message = `Olá, ${session.client.name}!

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
      break;

    case '1h':
      subject = `Sua sessão começa em 1 hora - DuoFuturo`;
      message = `Olá, ${session.client.name}!

Sua sessão de ${session.type} começa em 1 hora!

⏰ HORÁRIO: ${sessionTime}
👨‍🏫 MENTOR: ${session.mentor.name}
${session.link ? `🔗 LINK: ${session.link}` : ''}

Prepare-se para uma sessão produtiva!

Atenciosamente,
Equipe DuoFuturo 🚀`;
      break;

    case 'post':
      subject = `Obrigado pela sessão! - DuoFuturo`;
      message = `Olá, ${session.client.name}!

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
      break;
  }

  return { subject, message };
}