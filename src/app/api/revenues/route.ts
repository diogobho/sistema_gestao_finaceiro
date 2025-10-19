import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const revenues = await db.financialRecord.findMany({
      where: {
        type: 'RECEITA'
      },
      orderBy: {
        date: 'desc'
      }
    })

    const formattedRevenues = revenues.map(revenue => ({
      id: revenue.id,
      date: revenue.date.toISOString(),
      description: revenue.description,
      client: 'Cliente Demo', // Default client
      type: revenue.category,
      method: revenue.method,
      status: revenue.status,
      value: Math.abs(revenue.amount), // Convert to positive
      installments: revenue.installments ? `${revenue.currentInstallment || 1}/${revenue.installments}` : null
    }))

    return NextResponse.json(formattedRevenues)
  } catch (error) {
    console.error('Error fetching revenues:', error)
    return NextResponse.json({ error: 'Erro ao buscar receitas' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar campos obrigatórios
    if (!body.description || !body.value || !body.date || !body.category) {
      return NextResponse.json({ error: 'Campos obrigatórios: description, value, date, category' }, { status: 400 })
    }
    
    // Gerar IDs automaticamente para externalId se não fornecido
    const generateId = (prefix: string) => {
      const timestamp = Date.now().toString(36)
      const random = Math.random().toString(36).substr(2, 5)
      return `${prefix}-${timestamp}-${random}`.toUpperCase()
    }

    const revenue = await db.financialRecord.create({
      data: {
        description: body.description,
        amount: Math.abs(parseFloat(body.value)), // Converter para número positivo
        type: 'RECEITA',
        category: body.category as any,
        date: new Date(body.date),
        method: body.paymentMethod || 'TRANSFER',
        status: body.status || 'PENDING',
        externalId: generateId('REV'), // ID gerado automaticamente
        source: 'manual',
        isRecurring: false,
        clientId: body.clientId && body.clientId !== '' ? body.clientId : null,
        installments: body.installments || null,
        currentInstallment: body.installments ? 1 : null,
        companyId: 'cmgwp37zw0000txsqmr58atpe' // ID correto da empresa DuoFuturo
      }
    })

    return NextResponse.json(revenue, { status: 201 })
  } catch (error) {
    console.error('Error creating revenue:', error)
    return NextResponse.json({ error: 'Erro ao criar receita: ' + (error as Error).message }, { status: 500 })
  }
}