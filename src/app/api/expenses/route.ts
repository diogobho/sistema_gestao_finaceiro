import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const expenses = await db.financialRecord.findMany({
      where: {
        type: 'DESPESA'
      },
      orderBy: {
        date: 'desc'
      }
    })

    const formattedExpenses = expenses.map(expense => ({
      id: expense.id,
      date: expense.date.toISOString(),
      description: expense.description,
      category: expense.category,
      type: expense.category === 'SOFTWARE' || expense.category === 'ALUGUEL' || expense.category === 'ESCRITORIO' ? 'Fixo' : 'Variável',
      method: expense.method,
      status: expense.status,
      value: Math.abs(expense.amount), // Convert to positive
      installments: expense.installments ? `${expense.currentInstallment || 1}/${expense.installments}` : null
    }))

    return NextResponse.json(formattedExpenses)
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return NextResponse.json({ error: 'Erro ao buscar despesas' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Gerar IDs automaticamente para externalId se não fornecido
    const generateId = (prefix: string) => {
      const timestamp = Date.now().toString(36)
      const random = Math.random().toString(36).substr(2, 5)
      return `${prefix}-${timestamp}-${random}`.toUpperCase()
    }

    const expense = await db.financialRecord.create({
      data: {
        description: body.description,
        amount: -Math.abs(body.value), // Store as negative for expenses
        type: 'DESPESA',
        category: body.category as any,
        date: new Date(body.date),
        method: body.paymentMethod,
        status: body.status as any,
        externalId: generateId('EXP'), // ID gerado automaticamente
        source: 'manual',
        isRecurring: false,
        installments: body.installments,
        currentInstallment: body.installments ? 1 : null,
        companyId: 'cmgwp37zw0000txsqmr58atpe' // ID correto da empresa DuoFuturo
      }
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    console.error('Error creating expense:', error)
    return NextResponse.json({ error: 'Erro ao criar despesa: ' + (error as Error).message }, { status: 500 })
  }
}