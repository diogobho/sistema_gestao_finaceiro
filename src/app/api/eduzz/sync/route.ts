import { NextRequest, NextResponse } from 'next/server';
import { EduzzService } from '@/lib/services/eduzz';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { startDate, endDate } = await request.json();

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Data de início e fim são obrigatórias' },
        { status: 400 }
      );
    }

    const eduzzService = new EduzzService();
    
    // Sincronizar vendas
    const sales = await eduzzService.syncSales(startDate, endDate);
    
    // Sincronizar assinaturas
    const subscriptions = await eduzzService.syncSubscriptions();

    // Processar vendas e salvar no banco
    for (const sale of sales) {
      // Verificar se já existe
      const existingFinance = await db.finance.findFirst({
        where: {
          externalId: sale.id,
          source: 'eduzz'
        }
      });

      if (!existingFinance) {
        // Criar registro financeiro
        await db.finance.create({
          data: {
            type: 'RECEITA',
            description: `Venda Eduzz - ${sale.product.name}`,
            amount: sale.sale_price,
            date: new Date(sale.date_approved),
            status: sale.status === 'approved' ? 'CONFIRMED' : 'PENDING',
            method: 'EDUZZ',
            category: 'VENDA_DIGITAL',
            clientId: sale.customer_email ? await getOrCreateClient(sale) : null,
            externalId: sale.id.toString(),
            source: 'eduzz',
            metadata: {
              eduzzData: sale,
              productId: sale.product.id,
              productName: sale.product.name,
              customerName: sale.customer_name,
              customerEmail: sale.customer_email
            }
          }
        });
      }
    }

    // Processar assinaturas
    for (const subscription of subscriptions) {
      const existingFinance = await db.finance.findFirst({
        where: {
          externalId: subscription.id.toString(),
          source: 'eduzz_subscription'
        }
      });

      if (!existingFinance && subscription.status === 'active') {
        await db.finance.create({
          data: {
            type: 'RECEITA',
            description: `Assinatura Eduzz - ${subscription.product.name}`,
            amount: subscription.subscription_price,
            date: new Date(),
            status: 'RECURRING',
            method: 'EDUZZ',
            category: 'ASSINATURA',
            clientId: subscription.customer_email ? await getOrCreateClient(subscription) : null,
            externalId: subscription.id.toString(),
            source: 'eduzz_subscription',
            isRecurring: true,
            metadata: {
              eduzzData: subscription,
              productId: subscription.product.id,
              productName: subscription.product.name,
              customerName: subscription.customer_name,
              customerEmail: subscription.customer_email,
              nextPayment: subscription.next_charge
            }
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sincronização concluída: ${sales.length} vendas e ${subscriptions.length} assinaturas processadas`,
      data: {
        salesProcessed: sales.length,
        subscriptionsProcessed: subscriptions.length
      }
    });

  } catch (error) {
    console.error('Erro ao sincronizar com Eduzz:', error);
    return NextResponse.json(
      { error: 'Erro ao sincronizar dados com Eduzz' },
      { status: 500 }
    );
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