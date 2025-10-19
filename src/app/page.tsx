'use client'

import { MainLayout } from '@/components/layout/main-layout'
import { MetricCards, FutureMetrics } from '@/components/dashboard/metric-cards'
import { RevenueExpenseChart, ServiceDistributionChart, FinancialEvolutionChart } from '@/components/dashboard/charts'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'

export default function Dashboard() {
  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Visão geral do seu negócio</p>
        </div>

        {/* Main Metrics */}
        <MetricCards />

        {/* Charts Row */}
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <RevenueExpenseChart />
          <ServiceDistributionChart />
        </div>

        {/* Future Metrics and Transactions */}
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <FutureMetrics />
          </div>
          <div className="lg:col-span-2">
            <RecentTransactions />
          </div>
        </div>

        {/* Financial Evolution */}
        <FinancialEvolutionChart />
      </div>
    </MainLayout>
  )
}