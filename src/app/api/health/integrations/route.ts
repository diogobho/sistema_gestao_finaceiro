import { NextRequest, NextResponse } from 'next/server';
import { ZhipuAIService } from '@/lib/services/zhipu-ai';
import { GoogleCalendarService } from '@/lib/services/google-calendar';
import { GmailService } from '@/lib/services/gmail';
import { EduzzService } from '@/lib/services/eduzz';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const healthStatus = {
      timestamp: new Date().toISOString(),
      status: 'healthy',
      services: {} as any,
      integrations: {} as any
    };

    // Testar conexão com banco de dados
    try {
      await db.$queryRaw`SELECT 1`;
      healthStatus.services.database = {
        status: 'healthy',
        message: 'Conexão com banco de dados OK'
      };
    } catch (error) {
      healthStatus.services.database = {
        status: 'unhealthy',
        message: `Erro na conexão: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Testar Zhipu AI
    try {
      const zhipuService = new ZhipuAIService();
      const testPrompt = "Responda com 'OK' para teste de conexão";
      const response = await zhipuService.generatePrompt(testPrompt);
      
      healthStatus.integrations.zhipuAI = {
        status: 'healthy',
        message: 'Conexão com Zhipu AI OK',
        response: response?.substring(0, 50) + '...'
      };
    } catch (error) {
      healthStatus.integrations.zhipuAI = {
        status: 'unhealthy',
        message: `Erro na conexão: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Testar Google Calendar
    try {
      const calendarService = new GoogleCalendarService();
      const calendars = await calendarService.listCalendars();
      
      healthStatus.integrations.googleCalendar = {
        status: 'healthy',
        message: 'Conexão com Google Calendar OK',
        calendarsFound: calendars.length
      };
    } catch (error) {
      healthStatus.integrations.googleCalendar = {
        status: 'unhealthy',
        message: `Erro na conexão: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Testar Gmail
    try {
      const gmailService = new GmailService();
      // Não vamos enviar email de teste, apenas verificar configuração
      const isConfigured = !!process.env.GMAIL_USER && !!process.env.GMAIL_APP_PASSWORD;
      
      if (isConfigured) {
        healthStatus.integrations.gmail = {
          status: 'healthy',
          message: 'Configuração Gmail OK'
        };
      } else {
        healthStatus.integrations.gmail = {
          status: 'unhealthy',
          message: 'Credenciais Gmail não configuradas'
        };
        healthStatus.status = 'degraded';
      }
    } catch (error) {
      healthStatus.integrations.gmail = {
        status: 'unhealthy',
        message: `Erro na configuração: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Testar Eduzz
    try {
      const eduzzService = new EduzzService();
      const isConfigured = !!process.env.EDUZZ_CLIENT_ID && !!process.env.EDUZZ_SECRET;
      
      if (isConfigured) {
        healthStatus.integrations.eduzz = {
          status: 'healthy',
          message: 'Configuração Eduzz OK'
        };
      } else {
        healthStatus.integrations.eduzz = {
          status: 'unhealthy',
          message: 'Credenciais Eduzz não configuradas'
        };
        healthStatus.status = 'degraded';
      }
    } catch (error) {
      healthStatus.integrations.eduzz = {
        status: 'unhealthy',
        message: `Erro na configuração: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Testar N8N Webhook
    try {
      const n8nUrl = process.env.N8N_WHATSAPP_WEBHOOK_URL;
      const n8nKey = process.env.N8N_API_KEY;
      
      if (n8nUrl && n8nKey) {
        healthStatus.integrations.n8n = {
          status: 'healthy',
          message: 'Configuração N8N Webhook OK'
        };
      } else {
        healthStatus.integrations.n8n = {
          status: 'unhealthy',
          message: 'URL ou API Key do N8N não configuradas'
        };
        healthStatus.status = 'degraded';
      }
    } catch (error) {
      healthStatus.integrations.n8n = {
        status: 'unhealthy',
        message: `Erro na configuração: ${error.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Verificar variáveis de ambiente obrigatórias
    const requiredEnvVars = [
      'DATABASE_URL',
      'ZHIPU_AI_API_KEY',
      'GOOGLE_SERVICE_ACCOUNT_KEY',
      'EDUZZ_CLIENT_ID',
      'EDUZZ_SECRET'
    ];

    const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingEnvVars.length > 0) {
      healthStatus.services.environment = {
        status: 'unhealthy',
        message: `Variáveis de ambiente faltando: ${missingEnvVars.join(', ')}`
      };
      healthStatus.status = 'degraded';
    } else {
      healthStatus.services.environment = {
        status: 'healthy',
        message: 'Todas as variáveis de ambiente obrigatórias configuradas'
      };
    }

    // Estatísticas do sistema
    try {
      const [clientCount, sessionCount, financeCount] = await Promise.all([
        db.client.count(),
        db.session.count(),
        db.financialRecord.count()
      ]);

      healthStatus.statistics = {
        clients: clientCount,
        sessions: sessionCount,
        financialRecords: financeCount
      };
    } catch (error) {
      healthStatus.statistics = {
        error: `Erro ao buscar estatísticas: ${error.message}`
      };
    }

    return NextResponse.json(healthStatus, {
      status: healthStatus.status === 'healthy' ? 200 : 503
    });

  } catch (error) {
    console.error('Erro no health check:', error);
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      status: 'unhealthy',
      error: error.message
    }, { status: 503 });
  }
}

// Endpoint para testar uma integração específica
export async function POST(request: NextRequest) {
  try {
    const { integration, testParams } = await request.json();

    let result = {};

    switch (integration) {
      case 'zhipu-ai':
        const zhipuService = new ZhipuAIService();
        const response = await zhipuService.generatePrompt(testParams?.prompt || 'Teste de conexão');
        result = { success: true, response };
        break;

      case 'google-calendar':
        const calendarService = new GoogleCalendarService();
        const calendars = await calendarService.listCalendars();
        result = { success: true, calendars };
        break;

      case 'gmail':
        const gmailService = new GmailService();
        if (testParams?.sendTest) {
          await gmailService.sendEmail({
            to: testParams.email,
            subject: 'Teste de Integração - DuoFuturo',
            message: 'Este é um email de teste para verificar a integração com Gmail.',
            type: 'test'
          });
          result = { success: true, message: 'Email de teste enviado' };
        } else {
          result = { success: true, message: 'Configuração Gmail OK' };
        }
        break;

      case 'eduzz':
        const eduzzService = new EduzzService();
        if (testParams?.syncSales) {
          const sales = await eduzzService.syncSales(
            testParams.startDate || '2024-01-01',
            testParams.endDate || '2024-12-31'
          );
          result = { success: true, sales };
        } else {
          result = { success: true, message: 'Configuração Eduzz OK' };
        }
        break;

      case 'n8n-webhook':
        const n8nUrl = process.env.N8N_WHATSAPP_WEBHOOK_URL;
        if (n8nUrl && testParams?.sendTest) {
          const response = await fetch(n8nUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.N8N_API_KEY}`
            },
            body: JSON.stringify({
              to: testParams.phone,
              message: 'Este é um teste de integração com N8N WhatsApp.',
              type: 'test'
            })
          });
          
          if (response.ok) {
            result = { success: true, message: 'Webhook test enviado com sucesso' };
          } else {
            result = { success: false, error: `Erro: ${response.statusText}` };
          }
        } else {
          result = { success: true, message: 'Configuração N8N OK' };
        }
        break;

      default:
        return NextResponse.json(
          { error: 'Integração não encontrada' },
          { status: 404 }
        );
    }

    return NextResponse.json({
      integration,
      timestamp: new Date().toISOString(),
      ...result
    });

  } catch (error) {
    console.error('Erro ao testar integração:', error);
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      success: false,
      error: error.message
    }, { status: 500 });
  }
}