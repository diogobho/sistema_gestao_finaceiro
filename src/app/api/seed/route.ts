import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Create default company
    const company = await db.company.upsert({
      where: { slug: 'duofuturo' },
      update: {},
      create: {
        name: 'DuoFuturo',
        slug: 'duofuturo',
        ownerId: 'admin-001'
      }
    })

    // Create sample financial records (revenues)
    const revenues = [
      {
        description: 'Mentoria Individual - João Silva',
        amount: 1500,
        type: 'RECEITA' as const,
        category: 'MENTORIA' as const,
        date: new Date('2024-01-15'),
        method: 'PIX',
        status: 'CONFIRMED' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Pacote de Mentoria - Maria Santos',
        amount: 1200,
        type: 'RECEITA' as const,
        category: 'MENTORIA' as const,
        date: new Date('2024-01-20'),
        method: 'TRANSFER',
        status: 'CONFIRMED' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Coaching em Grupo - Marketing Team',
        amount: 3500,
        type: 'RECEITA' as const,
        category: 'COACHING' as const,
        date: new Date('2024-01-25'),
        method: 'PIX',
        status: 'CONFIRMED' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Mentoria Individual - João Silva (Fevereiro)',
        amount: 1500,
        type: 'RECEITA' as const,
        category: 'MENTORIA' as const,
        date: new Date('2024-02-15'),
        method: 'TRANSFER',
        status: 'PENDING' as const,
        companyId: company.id,
        source: 'manual'
      }
    ]

    for (const revenue of revenues) {
      await db.financialRecord.upsert({
        where: {
          description_date_companyId: {
            description: revenue.description,
            date: revenue.date,
            companyId: revenue.companyId
          }
        },
        update: revenue,
        create: revenue
      })
    }

    // Create sample financial records (expenses)
    const expenses = [
      {
        description: 'Marketing - Anúncios Google',
        amount: -500,
        type: 'DESPESA' as const,
        category: 'MARKETING' as const,
        date: new Date('2024-01-12'),
        method: 'CARD',
        status: 'PAID' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Assinatura Zoom Pro',
        amount: -299,
        type: 'DESPESA' as const,
        category: 'SOFTWARE' as const,
        date: new Date('2024-01-10'),
        method: 'CARD',
        status: 'PAID' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Aluguel Escritório',
        amount: -2000,
        type: 'DESPESA' as const,
        category: 'ALUGUEL' as const,
        date: new Date('2024-01-05'),
        method: 'TRANSFER',
        status: 'PAID' as const,
        companyId: company.id,
        source: 'manual'
      },
      {
        description: 'Fatura: MVP - Marketing',
        amount: -222,
        type: 'DESPESA' as const,
        category: 'MARKETING' as const,
        date: new Date('2025-10-03'),
        method: 'BOLETO',
        status: 'PENDING' as const,
        companyId: company.id,
        source: 'manual',
        installments: 12,
        currentInstallment: 1
      }
    ]

    for (const expense of expenses) {
      await db.financialRecord.upsert({
        where: {
          description_date_companyId: {
            description: expense.description,
            date: expense.date,
            companyId: expense.companyId
          }
        },
        update: expense,
        create: expense
      })
    }

    // Create sample clients
    const clients = [
      {
        name: 'João Silva',
        email: 'joao.silva@exemplo.com',
        phone: '+55 11 91234-5678',
        company: 'Tech Solutions Ltda',
        position: 'Desenvolvedor Senior',
        cpf: '123.456.789-00',
        companyId: company.id,
        status: 'ACTIVE' as const
      },
      {
        name: 'Maria Santos',
        email: 'maria.santos@exemplo.com',
        phone: '+55 11 92345-6789',
        company: 'Digital Marketing Co',
        position: 'Gerente de Marketing',
        cpf: '987.654.321-00',
        companyId: company.id,
        status: 'ACTIVE' as const
      },
      {
        name: 'Pedro Costa',
        email: 'pedro.costa@exemplo.com',
        phone: '+55 11 93456-7890',
        company: 'StartUp Innovations',
        position: 'CEO',
        cpf: '456.789.123-00',
        companyId: company.id,
        status: 'ACTIVE' as const
      }
    ]

    for (const client of clients) {
      await db.client.upsert({
        where: { email: client.email },
        update: client,
        create: client
      })
    }

    // Create sample users (mentors)
    const mentor = await db.user.upsert({
      where: { email: 'mentor@duofuturo.com' },
      update: {},
      create: {
        email: 'mentor@duofuturo.com',
        name: 'João Mentor',
        password: 'hashed_password', // In real app, this would be properly hashed
        role: 'MENTOR',
        companyId: company.id,
        status: 'APPROVED'
      }
    })

    // Get created clients to use their IDs
    const createdClients = await db.client.findMany({
      where: { companyId: company.id }
    })

    // Create sample sessions
    if (createdClients.length > 0) {
      const sessions = [
        {
          clientId: createdClients[0].id,
          mentorId: mentor.id,
          type: 'MENTORIA',
          title: 'Mentoria de Carreira - Sessão 1',
          description: 'Discussão sobre objetivos profissionais',
          duration: 60,
          date: new Date('2024-01-20T11:00:00'),
          status: 'SCHEDULED' as const,
          link: 'https://zoom.us/j/123456789',
          platform: 'Zoom',
          companyId: company.id
        },
        {
          clientId: createdClients.length > 1 ? createdClients[1].id : createdClients[0].id,
          mentorId: mentor.id,
          type: 'COACHING',
          title: 'Coaching - Liderança',
          description: 'Desenvolvimento de habilidades de liderança',
          duration: 90,
          date: new Date('2024-01-22T12:30:00'),
          status: 'SCHEDULED' as const,
          link: 'https://teams.microsoft.com/l/meetup-join/123456789',
          platform: 'Teams',
          companyId: company.id
        }
      ]

      for (const session of sessions) {
        await db.session.create({
          data: session
        })
      }
    }

    return NextResponse.json({ 
      message: 'Dados de exemplo criados com sucesso!',
      company: company.name,
      revenues: revenues.length,
      expenses: expenses.length,
      clients: clients.length,
      sessions: sessions.length
    })

  } catch (error) {
    console.error('Error seeding data:', error)
    return NextResponse.json({ error: 'Erro ao criar dados de exemplo' }, { status: 500 })
  }
}