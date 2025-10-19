import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const sessions = await db.session.findMany({
      orderBy: {
        date: 'asc'
      }
    })

    const formattedSessions = sessions.map(session => ({
      id: session.id,
      clientId: session.clientId,
      clientName: 'Cliente Demo', // Default client
      mentorId: session.mentorId,
      mentorName: 'João Mentor', // Default mentor
      type: session.type,
      title: session.title,
      description: session.description,
      scheduledDate: session.date.toISOString(),
      duration: session.duration,
      modality: 'online', // Default
      platform: session.platform,
      sessionLink: session.link,
      status: session.status.toLowerCase(),
      internalNotes: session.internalNotes,
      createdAt: session.createdAt.toISOString()
    }))

    return NextResponse.json(formattedSessions)
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json({ error: 'Erro ao buscar sessões' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar campos obrigatórios
    if (!body.clientId || !body.type || !body.date) {
      return NextResponse.json({ error: 'Campos obrigatórios: clientId, type, date' }, { status: 400 })
    }
    
    const session = await db.session.create({
      data: {
        clientId: body.clientId,
        mentorId: body.mentorId || null, // Tornar opcional
        companyId: 'cmgwp37zw0000txsqmr58atpe', // ID da empresa
        type: body.type.toUpperCase(),
        title: body.title,
        description: body.description,
        date: new Date(body.date),
        duration: body.duration || 60,
        platform: body.platform,
        link: body.link,
        status: 'SCHEDULED',
        notes: body.notes
      }
    })

    return NextResponse.json(session, { status: 201 })
  } catch (error) {
    console.error('Error creating session:', error)
    return NextResponse.json({ error: 'Erro ao criar sessão: ' + (error as Error).message }, { status: 500 })
  }
}