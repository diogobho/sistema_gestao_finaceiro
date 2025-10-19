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
import { Plus, Search, Download, RefreshCw, MoreHorizontal, ArrowUpRight, Calendar, TrendingUp } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NewRevenueDialog } from '@/components/forms/new-revenue-dialog'

interface Revenue {
  id: string
  date: string
  description: string
  client: string
  type: string
  method: string
  status: string
  value: number
  installments: string | null
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'confirmed':
    case 'paid':
      return <Badge className="bg-green-100 text-green-800">Confirmado</Badge>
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
    case 'pix':
      return <Badge variant="outline" className="text-purple-600 border-purple-600">Pix</Badge>
    case 'transfer':
      return <Badge variant="outline" className="text-blue-600 border-blue-600">Transfer</Badge>
    case 'card':
    case 'credit_card':
      return <Badge variant="outline" className="text-green-600 border-green-600">Card</Badge>
    default:
      return <Badge variant="outline">{method}</Badge>
  }
}

export default function ReceitasPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [monthFilter, setMonthFilter] = useState('all')
  const [revenues, setRevenues] = useState<Revenue[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  const fetchRevenues = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/revenues')
      if (response.ok) {
        const data = await response.json()
        setRevenues(data || [])
      }
    } catch (error) {
      console.error('Erro ao buscar receitas:', error)
      setRevenues([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    fetchRevenues()
  }, [])

  const filteredRevenues = revenues.filter(revenue => {
    const matchesSearch = revenue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         revenue.client.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || revenue.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const totalRevenue = filteredRevenues.reduce((sum, revenue) => sum + revenue.value, 0)
  const pendingRevenue = filteredRevenues.filter(r => r.status.toLowerCase() === 'pending').reduce((sum, revenue) => sum + revenue.value, 0)
  const averageTicket = filteredRevenues.length > 0 ? totalRevenue / filteredRevenues.length : 0

  if (!mounted) {
    return (
      <MainLayout userName="Administrador" userRole="Master Admin">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestão de Receitas</h1>
              <p className="text-gray-600">Controle todas as entradas financeiras</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Receitas</h1>
            <p className="text-gray-600">Controle todas as entradas financeiras</p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <Button variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              Sincronizar Eduzz
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <NewRevenueDialog onRevenueAdded={fetchRevenues}>
              <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
                <Plus className="mr-2 h-4 w-4" />
                Nova Receita
              </Button>
            </NewRevenueDialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Receita Total</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</div>
              <p className="text-xs text-green-600">Confirmado</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pendente</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(pendingRevenue)}</div>
              <p className="text-xs text-gray-500">Aguardando pagamento</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Transações</CardTitle>
              <Plus className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{filteredRevenues.length}</div>
              <p className="text-xs text-gray-500">Total de registros</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Ticket Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(averageTicket)}</div>
              <p className="text-xs text-gray-500">Por transação</p>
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
                    placeholder="Buscar receitas..."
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
                  <SelectItem value="all">Todos Status</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="overdue">Atrasado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={monthFilter} onValueChange={setMonthFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Mês" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os meses</SelectItem>
                  <SelectItem value="january">Janeiro</SelectItem>
                  <SelectItem value="february">Fevereiro</SelectItem>
                  <SelectItem value="march">Março</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Revenues List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Lista de Receitas</CardTitle>
            <p className="text-sm text-gray-600">{filteredRevenues.length} receitas encontradas</p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p>Carregando receitas...</p>
              </div>
            ) : filteredRevenues.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Nenhuma receita encontrada</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Data</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Descrição</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Cliente</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Tipo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Método</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Valor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Parcelas</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRevenues.map((revenue) => (
                      <tr key={revenue.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{formatDateTime(revenue.date)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{revenue.description}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{revenue.client}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{revenue.type}</p>
                        </td>
                        <td className="py-3 px-4">
                          {getMethodBadge(revenue.method)}
                        </td>
                        <td className="py-3 px-4">
                          {getStatusBadge(revenue.status)}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-green-600">{formatCurrency(revenue.value)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-900">{revenue.installments || '-'}</p>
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
                              <DropdownMenuItem>Enviar comprovante</DropdownMenuItem>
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