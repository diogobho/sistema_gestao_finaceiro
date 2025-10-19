import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const clients = await db.client.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedClients = clients.map(client => ({
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      company: client.company,
      position: client.position,
      mentor: 'João Mentor', // Default mentor
      status: client.status,
      contracts: 1, // Default
      totalValue: 1000, // Default
      nextSession: 'Agendar',
      initials: client.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    }))

    return NextResponse.json(formattedClients)
  } catch (error) {
    console.error('Error fetching clients:', error)
    return NextResponse.json({ error: 'Erro ao buscar clientes' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const client = await db.client.create({
      data: {
        name: body.name,
        email: body.email,
        phone: body.phone || null,
        cpf: body.cpf || null,
        company: body.company || null,
        position: body.position || null,
        birthDate: body.birthDate ? new Date(body.birthDate) : null,
        howMet: body.howFound || null,
        address: body.address || null,
        city: body.city || null,
        state: body.state || null,
        cep: body.cep || null,
        mentorId: body.mentorId && body.mentorId !== '' ? body.mentorId : null,
        notes: body.observations || null,
        status: 'ACTIVE',
        monthlyRevenue: 0,
        currentPhase: 'ZERO_TO_5K',
        objective: null,
        companyId: 'cmgwp37zw0000txsqmr58atpe'
      }
    })

    return NextResponse.json(client, { status: 201 })
  } catch (error) {
    console.error('Error creating client:', error)
    return NextResponse.json({ 
      error: 'Erro ao criar cliente: ' + (error as Error).message,
      details: error 
    }, { status: 500 })
  }
}