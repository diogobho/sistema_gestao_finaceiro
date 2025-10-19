'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

const revenueExpenseData = [
  { month: 'Jan', receitas: 15000, despesas: 8000 },
  { month: 'Fev', receitas: 18000, despesas: 9000 },
  { month: 'Mar', receitas: 22000, despesas: 10000 },
  { month: 'Abr', receitas: 20000, despesas: 9500 },
  { month: 'Mai', receitas: 25000, despesas: 11000 },
  { month: 'Jun', receitas: 28000, despesas: 12000 },
]

const serviceDistributionData = [
  { name: 'Mentoria Individual', value: 45, color: '#f97316' },
  { name: 'Coaching em Grupo', value: 25, color: '#3b82f6' },
  { name: 'Workshops', value: 20, color: '#22c55e' },
  { name: 'Consultoria', value: 10, color: '#f59e0b' },
]

const monthlyEvolutionData = [
  { month: 'Jul/23', receitas: 12000, despesas: 7000, lucro: 5000 },
  { month: 'Ago/23', receitas: 14000, despesas: 7500, lucro: 6500 },
  { month: 'Set/23', receitas: 16000, despesas: 8000, lucro: 8000 },
  { month: 'Out/23', receitas: 18000, despesas: 8500, lucro: 9500 },
  { month: 'Nov/23', receitas: 20000, despesas: 9000, lucro: 11000 },
  { month: 'Dez/23', receitas: 22000, despesas: 9500, lucro: 12500 },
  { month: 'Jan/24', receitas: 25000, despesas: 10000, lucro: 15000 },
]

export function RevenueExpenseChart() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Receitas vs Despesas</CardTitle>
        <p className="text-sm text-gray-600">Evolução mensal dos últimos 6 meses</p>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueExpenseData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => [`R$ ${value.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`, '']}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey="receitas" fill="#f97316" radius={[8, 8, 0, 0]} />
            <Bar dataKey="despesas" fill="#ef4444" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function ServiceDistributionChart() {
  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader>
        <CardTitle>Distribuição de Serviços</CardTitle>
        <p className="text-sm text-gray-600">Receitas por tipo de serviço</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={serviceDistributionData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {serviceDistributionData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function FinancialEvolutionChart() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Evolução Financeira</CardTitle>
        <p className="text-sm text-gray-600">Receitas, despesas e lucro mensal</p>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyEvolutionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => [`R$ ${value.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`, '']}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
            />
            <Line type="monotone" dataKey="receitas" stroke="#f97316" strokeWidth={2} />
            <Line type="monotone" dataKey="despesas" stroke="#ef4444" strokeWidth={2} />
            <Line type="monotone" dataKey="lucro" stroke="#22c55e" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}