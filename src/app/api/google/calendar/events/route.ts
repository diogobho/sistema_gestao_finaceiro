import { NextRequest, NextResponse } from 'next/server';
import { GoogleCalendarService } from '@/lib/services/google-calendar';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, action } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: 'ID da sessão é obrigatório' },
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

    const calendarService = new GoogleCalendarService();
    
    switch (action) {
      case 'create':
        return await createCalendarEvent(session, calendarService);
      case 'update':
        return await updateCalendarEvent(session, calendarService);
      case 'delete':
        return await deleteCalendarEvent(session, calendarService);
      default:
        return NextResponse.json(
          { error: 'Ação inválida' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Erro ao gerenciar evento do calendário:', error);
    return NextResponse.json(
      { error: 'Erro ao gerenciar evento do calendário' },
      { status: 500 }
    );
  }
}

async function createCalendarEvent(session: any, calendarService: GoogleCalendarService) {
  try {
    // Verificar se já existe um evento vinculado
    if (session.googleEventId) {
      return NextResponse.json(
        { error: 'Sessão já possui um evento no Google Calendar' },
        { status: 400 }
      );
    }

    // Criar evento no Google Calendar
    const eventData = {
      summary: session.title || `${session.type} - ${session.client.name}`,
      description: generateEventDescription(session),
      start: {
        dateTime: session.date.toISOString(),
        timeZone: 'America/Sao_Paulo'
      },
      end: {
        dateTime: new Date(session.date.getTime() + session.duration * 60000).toISOString(),
        timeZone: 'America/Sao_Paulo'
      },
      attendees: [
        {
          email: session.client.email,
          displayName: session.client.name
        },
        {
          email: session.mentor.email,
          displayName: session.mentor.name
        }
      ],
      conferenceData: {
        createRequest: {
          requestId: `session_${session.id}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 dia antes
          { method: 'popup', minutes: 30 }, // 30 minutos antes
          { method: 'email', minutes: 30 } // 30 minutos antes
        ]
      }
    };

    const event = await calendarService.createEvent(eventData);

    // Atualizar sessão com o ID do evento
    await db.session.update({
      where: { id: session.id },
      data: {
        googleEventId: event.id,
        googleCalendarLink: event.hangoutLink
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Evento criado com sucesso',
      event: {
        id: event.id,
        link: event.htmlLink,
        meetLink: event.hangoutLink
      }
    });

  } catch (error) {
    console.error('Erro ao criar evento no calendário:', error);
    return NextResponse.json(
      { error: 'Erro ao criar evento no Google Calendar' },
      { status: 500 }
    );
  }
}

async function updateCalendarEvent(session: any, calendarService: GoogleCalendarService) {
  try {
    if (!session.googleEventId) {
      return NextResponse.json(
        { error: 'Sessão não possui um evento no Google Calendar' },
        { status: 400 }
      );
    }

    // Atualizar evento no Google Calendar
    const eventData = {
      summary: session.title || `${session.type} - ${session.client.name}`,
      description: generateEventDescription(session),
      start: {
        dateTime: session.date.toISOString(),
        timeZone: 'America/Sao_Paulo'
      },
      end: {
        dateTime: new Date(session.date.getTime() + session.duration * 60000).toISOString(),
        timeZone: 'America/Sao_Paulo'
      },
      attendees: [
        {
          email: session.client.email,
          displayName: session.client.name
        },
        {
          email: session.mentor.email,
          displayName: session.mentor.name
        }
      ]
    };

    const event = await calendarService.updateEvent(session.googleEventId, eventData);

    return NextResponse.json({
      success: true,
      message: 'Evento atualizado com sucesso',
      event: {
        id: event.id,
        link: event.htmlLink,
        meetLink: event.hangoutLink
      }
    });

  } catch (error) {
    console.error('Erro ao atualizar evento no calendário:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar evento no Google Calendar' },
      { status: 500 }
    );
  }
}

async function deleteCalendarEvent(session: any, calendarService: GoogleCalendarService) {
  try {
    if (!session.googleEventId) {
      return NextResponse.json(
        { error: 'Sessão não possui um evento no Google Calendar' },
        { status: 400 }
      );
    }

    // Excluir evento no Google Calendar
    await calendarService.deleteEvent(session.googleEventId);

    // Remover referência do evento da sessão
    await db.session.update({
      where: { id: session.id },
      data: {
        googleEventId: null,
        googleCalendarLink: null
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Evento excluído com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir evento no calendário:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir evento no Google Calendar' },
      { status: 500 }
    );
  }
}

function generateEventDescription(session: any): string {
  let description = `Sessão de ${session.type}\n\n`;
  description += `👤 Cliente: ${session.client.name}\n`;
  description += `📧 Email: ${session.client.email}\n`;
  
  if (session.client.company) {
    description += `🏢 Empresa: ${session.client.company}\n`;
  }
  
  if (session.client.position) {
    description += `💼 Cargo: ${session.client.position}\n`;
  }
  
  description += `\n👨‍🏫 Mentor: ${session.mentor.name}\n`;
  description += `⏱️ Duração: ${session.duration} minutos\n`;
  
  if (session.description) {
    description += `\n📝 Descrição:\n${session.description}\n`;
  }
  
  if (session.link) {
    description += `\n🔗 Link da sessão: ${session.link}\n`;
  }
  
  description += `\n---\n`;
  description += `Este evento foi gerado automaticamente pelo Sistema DuoFuturo`;
  
  return description;
}

// Sincronizar todas as sessões com o Google Calendar
export async function PUT(request: NextRequest) {
  try {
    const { mentorId, startDate, endDate } = await request.json();

    let whereClause: any = {};
    
    if (mentorId) {
      whereClause.mentorId = mentorId;
    }
    
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const sessions = await db.session.findMany({
      where: whereClause,
      include: {
        client: true,
        mentor: true
      }
    });

    const calendarService = new GoogleCalendarService();
    const results = [];

    for (const session of sessions) {
      try {
        if (session.googleEventId) {
          // Atualizar evento existente
          await updateCalendarEvent(session, calendarService);
          results.push({ sessionId: session.id, action: 'updated', success: true });
        } else {
          // Criar novo evento
          await createCalendarEvent(session, calendarService);
          results.push({ sessionId: session.id, action: 'created', success: true });
        }
      } catch (error) {
        results.push({ 
          sessionId: session.id, 
          action: 'error', 
          success: false, 
          error: error.message 
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Sincronização concluída',
      results: results
    });

  } catch (error) {
    console.error('Erro na sincronização em lote:', error);
    return NextResponse.json(
      { error: 'Erro ao sincronizar sessões com o Google Calendar' },
      { status: 500 }
    );
  }
}