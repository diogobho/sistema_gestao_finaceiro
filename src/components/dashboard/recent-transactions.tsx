'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/theme'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

const transactions = [
  {
    id: 1,
    description: 'Mentoria - João Silva',
    date: '2024-01-15',
    amount: 1500,
    type: 'income',
    status: 'paid'
  },
  {
    id: 2,
    description: 'Software - Assinatura',
    date: '2024-01-14',
    amount: 299,
    type: 'expense',
    status: 'paid'
  },
  {
    id: 3,
    description: 'Workshop - Liderança',
    date: '2024-01-13',
    amount: 3500,
    type: 'income',
    status: 'pending'
  },
  {
    id: 4,
    description: 'Marketing - Anúncios',
    date: '2024-01-12',
    amount: 500,
    type: 'expense',
    status: 'paid'
  },
  {
    id: 5,
    description: 'Coaching - Maria Santos',
    date: '2024-01-11',
    amount: 1200,
    type: 'income',
    status: 'paid'
  },
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
      return <Badge className="bg-green-100 text-green-800">Pago</Badge>
    case 'pending':
      return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
    default:
      return <Badge className="bg-gray-100 text-gray-800">Desconhecido</Badge>
  }
}

export function RecentTransactions() {
  return (
    <Card className="col-span-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Transações Recentes</CardTitle>
          <p className="text-sm text-gray-600">Últimas movimentações financeiras</p>
        </div>
        <Button variant="outline" size="sm">
          Ver Todas
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${
                  transaction.type === 'income' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {transaction.type === 'income' ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{transaction.description}</p>
                  <p className="text-sm text-gray-500">{formatDateTime(transaction.date)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
                {getStatusBadge(transaction.status)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}