import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { GmailService } from '@/lib/services/gmail';

// Webhook para receber notificações do Eduzz
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-eduzz-signature');

    // Validar assinatura do webhook (implementar validação real)
    if (!signature) {
      return NextResponse.json(
        { error: 'Assinatura inválida' },
        { status: 401 }
      );
    }

    const eventData = JSON.parse(body);
    console.log('Webhook Eduzz recebido:', eventData.type, eventData.data);

    // Processar diferentes tipos de eventos
    switch (eventData.type) {
      case 'sale_approved':
        await handleSaleApproved(eventData.data);
        break;
      case 'sale_cancelled':
        await handleSaleCancelled(eventData.data);
        break;
      case 'subscription_created':
        await handleSubscriptionCreated(eventData.data);
        break;
      case 'subscription_cancelled':
        await handleSubscriptionCancelled(eventData.data);
        break;
      case 'payment_delayed':
        await handlePaymentDelayed(eventData.data);
        break;
      default:
        console.log('Evento não tratado:', eventData.type);
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Erro no webhook Eduzz:', error);
    return NextResponse.json(
      { error: 'Erro interno' },
      { status: 500 }
    );
  }
}

async function handleSaleApproved(saleData: any) {
  try {
    // Atualizar status da venda
    await db.finance.updateMany({
      where: {
        externalId: saleData.id.toString(),
        source: 'eduzz'
      },
      data: {
        status: 'CONFIRMED',
        date: new Date(saleData.date_approved)
      }
    });

    // Enviar email de confirmação
    const gmailService = new GmailService();
    await gmailService.sendPaymentConfirmation({
      customerName: saleData.customer_name,
      customerEmail: saleData.customer_email,
      productName: saleData.product.name,
      amount: saleData.sale_price,
      date: new Date(saleData.date_approved)
    });

    console.log(`Venda ${saleData.id} aprovada e email enviado`);
  } catch (error) {
    console.error('Erro ao processar venda aprovada:', error);
  }
}

async function handleSaleCancelled(saleData: any) {
  try {
    // Atualizar status da venda
    await db.finance.updateMany({
      where: {
        externalId: saleData.id.toString(),
        source: 'eduzz'
      },
      data: {
        status: 'CANCELLED'
      }
    });

    console.log(`Venda ${saleData.id} cancelada`);
  } catch (error) {
    console.error('Erro ao processar venda cancelada:', error);
  }
}

async function handleSubscriptionCreated(subscriptionData: any) {
  try {
    // Processar nova assinatura
    const clientId = await getOrCreateClient(subscriptionData);
    
    if (clientId) {
      await db.finance.create({
        data: {
          type: 'RECEITA',
          description: `Assinatura Eduzz - ${subscriptionData.product.name}`,
          amount: subscriptionData.subscription_price,
          date: new Date(),
          status: 'RECURRING',
          method: 'EDUZZ',
          category: 'ASSINATURA',
          clientId: clientId,
          externalId: subscriptionData.id.toString(),
          source: 'eduzz_subscription',
          isRecurring: true,
          metadata: {
            eduzzData: subscriptionData,
            productId: subscriptionData.product.id,
            productName: subscriptionData.product.name,
            customerName: subscriptionData.customer_name,
            customerEmail: subscriptionData.customer_email,
            nextPayment: subscriptionData.next_charge
          }
        }
      });
    }

    console.log(`Assinatura ${subscriptionData.id} criada`);
  } catch (error) {
    console.error('Erro ao processar assinatura criada:', error);
  }
}

async function handleSubscriptionCancelled(subscriptionData: any) {
  try {
    // Atualizar status da assinatura
    await db.finance.updateMany({
      where: {
        externalId: subscriptionData.id.toString(),
        source: 'eduzz_subscription'
      },
      data: {
        status: 'CANCELLED'
      }
    });

    console.log(`Assinatura ${subscriptionData.id} cancelada`);
  } catch (error) {
    console.error('Erro ao processar assinatura cancelada:', error);
  }
}

async function handlePaymentDelayed(paymentData: any) {
  try {
    // Atualizar status do pagamento
    await db.finance.updateMany({
      where: {
        externalId: paymentData.sale_id?.toString(),
        source: 'eduzz'
      },
      data: {
        status: 'OVERDUE'
      }
    });

    // Enviar notificação por WhatsApp via n8n webhook
    await sendWhatsAppNotification(paymentData);

    // Enviar email de notificação
    const gmailService = new GmailService();
    await gmailService.sendPaymentDelayNotification({
      customerName: paymentData.customer_name,
      customerEmail: paymentData.customer_email,
      productName: paymentData.product_name,
      amount: paymentData.amount,
      dueDate: new Date(paymentData.due_date)
    });

    console.log(`Pagamento atrasado processado: ${paymentData.sale_id}`);
  } catch (error) {
    console.error('Erro ao processar pagamento atrasado:', error);
  }
}

async function getOrCreateClient(eduzzData: any): Promise<string | null> {
  try {
    // Procurar cliente pelo email
    let client = await db.client.findFirst({
      where: {
        email: eduzzData.customer_email
      }
    });

    if (!client) {
      // Criar novo cliente
      client = await db.client.create({
        data: {
          name: eduzzData.customer_name || 'Cliente Eduzz',
          email: eduzzData.customer_email,
          phone: eduzzData.customer_phone || '',
          company: 'Eduzz',
          position: 'Cliente',
          mentorId: null, // Atribuir ao mentor padrão ou admin
          status: 'ACTIVE'
        }
      });
    }

    return client.id;
  } catch (error) {
    console.error('Erro ao criar/atualizar cliente:', error);
    return null;
  }
}

async function sendWhatsAppNotification(paymentData: any) {
  try {
    // Enviar notificação para o webhook do n8n
    const n8nWebhookUrl = process.env.N8N_WHATSAPP_WEBHOOK_URL;
    
    if (!n8nWebhookUrl) {
      console.warn('URL do webhook n8n não configurada');
      return;
    }

    const message = `⚠️ *Pagamento Atrasado*\n\n` +
      `Olá, ${paymentData.customer_name}!\n\n` +
      `Identificamos que seu pagamento está atrasado:\n` +
      `📦 Produto: ${paymentData.product_name}\n` +
      `💰 Valor: R$ ${paymentData.amount}\n` +
      `📅 Vencimento: ${new Date(paymentData.due_date).toLocaleDateString('pt-BR')}\n\n` +
      `Por favor, regularize sua situação para continuar com acesso ao conteúdo.\n\n` +
      `Dúvidas? Entre em contato conosco.`;

    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: paymentData.customer_phone,
        message: message,
        type: 'payment_delay'
      })
    });

    if (!response.ok) {
      throw new Error(`Erro ao enviar WhatsApp: ${response.statusText}`);
    }

    console.log('Notificação WhatsApp enviada com sucesso');
  } catch (error) {
    console.error('Erro ao enviar notificação WhatsApp:', error);
  }
}