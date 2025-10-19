'use client'

import { useState } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/theme'
import { Download, FileText, TrendingUp, DollarSign, Target, BarChart3 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const financialEvolutionData = [
  { month: 'Jul/23', receitas: 12000, despesas: 7000, lucro: 5000 },
  { month: 'Ago/23', receitas: 14000, despesas: 7500, lucro: 6500 },
  { month: 'Set/23', receitas: 16000, despesas: 8000, lucro: 8000 },
  { month: 'Out/23', receitas: 18000, despesas: 8500, lucro: 9500 },
  { month: 'Nov/23', receitas: 20000, despesas: 9000, lucro: 11000 },
  { month: 'Dez/23', receitas: 22000, despesas: 9500, lucro: 12500 },
  { month: 'Jan/24', receitas: 25000, despesas: 10000, lucro: 15000 },
]

const monthlyComparisonData = [
  { month: 'Jan', receitas: 25000, despesas: 10000, lucro: 15000 },
  { month: 'Fev', receitas: 28000, despesas: 11000, lucro: 17000 },
  { month: 'Mar', receitas: 32000, despesas: 12000, lucro: 20000 },
  { month: 'Abr', receitas: 30000, despesas: 11500, lucro: 18500 },
  { month: 'Mai', receitas: 35000, despesas: 13000, lucro: 22000 },
  { month: 'Jun', receitas: 38000, despesas: 14000, lucro: 24000 },
]

export default function RelatoriosPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('6months')

  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Relatórios Financeiros</h1>
            <p className="text-gray-600">Análise detalhada do desempenho financeiro</p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="6months">Últimos 6 Meses</option>
              <option value="1year">Último Ano</option>
              <option value="3months">Últimos 3 Meses</option>
            </select>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
            <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
              <FileText className="mr-2 h-4 w-4" />
              Gerar Relatório
            </Button>
          </div>
        </div>

        {/* Main Metrics */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(125000)}</div>
              <p className="text-xs text-green-600">+12.5% vs período anterior</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Lucro Líquido</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(80000)}</div>
              <p className="text-xs text-gray-500">Margem de 64%</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Ticket Médio</CardTitle>
              <BarChart3 className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(1500)}</div>
              <p className="text-xs text-green-600">+25% vs período anterior</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">ROI</CardTitle>
              <Target className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">280%</div>
              <p className="text-xs text-gray-500">Retorno sobre investimento</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="revenue">Receitas</TabsTrigger>
            <TabsTrigger value="profitability">Rentabilidade</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Evolução Financeira</CardTitle>
                <p className="text-sm text-gray-600">Receitas, despesas e lucro mensal</p>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={financialEvolutionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                      contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
                    />
                    <Line type="monotone" dataKey="receitas" stroke="#f97316" strokeWidth={2} />
                    <Line type="monotone" dataKey="despesas" stroke="#ef4444" strokeWidth={2} />
                    <Line type="monotone" dataKey="lucro" stroke="#22c55e" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Receitas Mensais</CardTitle>
                  <p className="text-sm text-gray-600">Evolução das receitas</p>
                </CardHeader>
                <CardContent className="pl-2">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyComparisonData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                        contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
                      />
                      <Bar dataKey="receitas" fill="#f97316" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribuição de Receitas</CardTitle>
                  <p className="text-sm text-gray-600">Por categoria de serviço</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-sm">Mentoria Individual</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(56250)}</p>
                        <p className="text-xs text-gray-500">45%</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm">Coaching em Grupo</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(31250)}</p>
                        <p className="text-xs text-gray-500">25%</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm">Workshops</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(25000)}</p>
                        <p className="text-xs text-gray-500">20%</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm">Consultoria</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(12500)}</p>
                        <p className="text-xs text-gray-500">10%</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profitability" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Margem de Lucro</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-600">64%</div>
                    <p className="text-sm text-gray-500 mt-2">Margem média do período</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Custo de Aquisição</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-600">{formatCurrency(450)}</div>
                    <p className="text-sm text-gray-500 mt-2">Por cliente</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Lifetime Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-purple-600">{formatCurrency(2778)}</div>
                    <p className="text-sm text-gray-500 mt-2">Valor médio por cliente</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Análise de Rentabilidade</CardTitle>
                <p className="text-sm text-gray-600">Comparativo mensal</p>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                      contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
                    />
                    <Bar dataKey="lucro" fill="#22c55e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}