'use client'

import React, { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency, formatDateTime } from '@/lib/theme'
import { Plus, Search, Download, MoreHorizontal, ArrowDownRight, Calendar, CreditCard } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NewExpenseDialog } from '@/components/forms/new-expense-dialog'

interface Expense {
  id: string
  date: string
  description: string
  category: string
  type: string
  method: string
  status: string
  value: number
  installments: string | null
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'paid':
      return <Badge className="bg-green-100 text-green-800">Pago</Badge>
    case 'pending':
      return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
    case 'overdue':
      return <Badge className="bg-red-100 text-red-800">Atrasado</Badge>
    default:
      return <Badge className="bg-gray-100 text-gray-800">Desconhecido</Badge>
  }
}

const getMethodBadge = (method: string) => {
  switch (method.toLowerCase()) {
    case 'boleto':
    case 'bank_slip':
      return <Badge variant="outline" className="text-orange-600 border-orange-600">Boleto</Badge>
    case 'card':
    case 'credit_card':
      return <Badge variant="outline" className="text-blue-600 border-blue-600">Card</Badge>
    case 'transfer':
      return <Badge variant="outline" className="text-green-600 border-green-600">Transfer</Badge>
    default:
      return <Badge variant="outline">{method}</Badge>
  }
}

const getTypeBadge = (type: string) => {
  switch (type.toLowerCase()) {
    case 'fixa':
    case 'fixo':
      return <Badge variant="secondary" className="bg-purple-100 text-purple-800">Fixo</Badge>
    case 'variavel':
    case 'variável':
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Variável</Badge>
    default:
      return <Badge variant="secondary">{type}</Badge>
  }
}

export default function DespesasPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  const fetchExpenses = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/expenses')
      if (response.ok) {
        const data = await response.json()
        setExpenses(data || [])
      }
    } catch (error) {
      console.error('Erro ao buscar despesas:', error)
      setExpenses([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    fetchExpenses()
  }, [])

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || expense.status.toLowerCase() === statusFilter.toLowerCase()
    const matchesCategory = categoryFilter === 'all' || expense.category.toLowerCase() === categoryFilter.toLowerCase()
    return matchesSearch && matchesStatus && matchesCategory
  })

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.value, 0)
  const pendingExpenses = filteredExpenses.filter(e => e.status.toLowerCase() === 'pending').reduce((sum, expense) => sum + expense.value, 0)
  const fixedExpenses = filteredExpenses.filter(e => e.type.toLowerCase() === 'fixo' || e.type.toLowerCase() === 'fixa').reduce((sum, expense) => sum + expense.value, 0)

  if (!mounted) {
    return (
      <MainLayout userName="Administrador" userRole="Master Admin">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestão de Despesas</h1>
              <p className="text-gray-600">Controle todas as saídas financeiras</p>
            </div>
          </div>
          <div className="text-center py-8">
            <p>Carregando...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Despesas</h1>
            <p className="text-gray-600">Controle todas as saídas financeiras</p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <NewExpenseDialog onExpenseAdded={fetchExpenses}>
              <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
                <Plus className="mr-2 h-4 w-4" />
                Nova Despesa
              </Button>
            </NewExpenseDialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Despesas Totais</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</div>
              <p className="text-xs text-green-600">Pagas</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pendentes</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(pendingExpenses)}</div>
              <p className="text-xs text-gray-500">A pagar</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Fixas</CardTitle>
              <CreditCard className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(fixedExpenses)}</div>
              <p className="text-xs text-gray-500">Mensais</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Transações</CardTitle>
              <Plus className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{filteredExpenses.length}</div>
              <p className="text-xs text-gray-500">Total de registros</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar despesas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="paid">Pago</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="overdue">Atrasado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="software">Software</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="impostos">Impostos</SelectItem>
                  <SelectItem value="aluguel">Aluguel</SelectItem>
                  <SelectItem value="escritorio">Escritório</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Expenses List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Lista de Despesas</CardTitle>
            <p className="text-sm text-gray-600">{filteredExpenses.length} despesas encontradas</p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p>Carregando despesas...</p>
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Nenhuma despesa encontrada</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Data</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Descrição</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Tipo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Método</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Valor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Parcelas</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{formatDateTime(expense.date)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900 whitespace-pre-line">{expense.description}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{expense.category}</p>
                        </td>
                        <td className="py-3 px-4">
                          {getTypeBadge(expense.type)}
                        </td>
                        <td className="py-3 px-4">
                          {getMethodBadge(expense.method)}
                        </td>
                        <td className="py-3 px-4">
                          {getStatusBadge(expense.status)}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-red-600">{formatCurrency(expense.value)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-sm text-gray-900">{expense.installments || '-'}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Ver detalhes</DropdownMenuItem>
                              <DropdownMenuItem>Editar</DropdownMenuItem>
                              <DropdownMenuItem>Marcar como pago</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">Excluir</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}