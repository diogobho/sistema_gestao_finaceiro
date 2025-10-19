import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    
    let whereClause = {}
    if (role === 'MENTOR') {
      whereClause = { role: 'MENTOR' }
    }
    
    const users = await db.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name || 'Sem Nome',
      email: user.email,
      role: user.role,
      status: user.status.toLowerCase() === 'approved' ? 'active' : 'pending',
      company: 'Empresa Demo', // Default company
      clients: 0, // Default
      sessions: 0, // Default
      lastAccess: 'Nunca'
    }))

    return NextResponse.json(formattedUsers)
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Erro ao buscar usuários' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Hash password
    const hashedPassword = await bcrypt.hash(body.password, 10)

    const user = await db.user.create({
      data: {
        email: body.email,
        name: body.name,
        password: hashedPassword,
        role: body.role === 'admin' ? 'MENTOR' : 'MENTOR', // Corrigir role para valores válidos
        companyId: 'cmgwp37zw0000txsqmr58atpe', // ID correto da empresa
        status: 'APPROVED' // Auto approve for demo
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true
      }
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 })
  }
}