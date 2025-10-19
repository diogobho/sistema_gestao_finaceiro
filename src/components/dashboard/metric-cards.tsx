'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Users, DollarSign, Calendar, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/theme'

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  changeType?: 'increase' | 'decrease'
  icon: React.ReactNode
  description?: string
}

function MetricCard({ title, value, change, changeType, icon, description }: MetricCardProps) {
  const isPositive = changeType === 'increase'
  
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        <div className="p-2 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? formatCurrency(value) : value}
        </div>
        {change !== undefined && (
          <div className="flex items-center mt-2">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
          </div>
        )}
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

export function MetricCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title="Receita Total"
        value={125000}
        change={12.5}
        changeType="increase"
        icon={<DollarSign className="h-4 w-4 text-orange-500" />}
      />
      <MetricCard
        title="Despesas"
        value={45000}
        change={8}
        changeType="increase"
        icon={<TrendingDown className="h-4 w-4 text-red-500" />}
      />
      <MetricCard
        title="Lucro Líquido"
        value={80000}
        change={15}
        changeType="increase"
        icon={<TrendingUp className="h-4 w-4 text-green-500" />}
      />
      <MetricCard
        title="Clientes Ativos"
        value={45}
        change={5}
        changeType="increase"
        icon={<Users className="h-4 w-4 text-blue-500" />}
      />
    </div>
  )
}

export function FutureMetrics() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <MetricCard
        title="A Receber Futuro"
        value={1500}
        icon={<Calendar className="h-4 w-4 text-orange-500" />}
        description="1 pagamento pendente"
      />
      <MetricCard
        title="A Pagar Futuro"
        value={222}
        icon={<AlertCircle className="h-4 w-4 text-red-500" />}
        description="1 despesa pendente"
      />
    </div>
  )
}