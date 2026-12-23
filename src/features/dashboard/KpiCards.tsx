// البطاقات الرئيسية الأربع الظاهرة دائمًا في لوحة التحكم
import { memo } from 'react'
import {
  AppstoreOutlined,
  FileTextOutlined,
  RiseOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'

import AppCard from '../../components/ui/AppCard'
import {
  formatCurrency,
  formatGrowth,
  formatNumber,
} from './format'
import type { DashboardData } from './mockDashboardService'

interface KpiCardsProps {
  kpis: DashboardData['kpis']
}

interface KpiItem {
  key: string
  label: string
  value: string
  detail: string
  icon: ReactNode
}

function KpiCards({ kpis }: KpiCardsProps) {
  const items: KpiItem[] = [
    {
      key: 'sales',
      label: 'إجمالي المبيعات',
      value: formatCurrency(kpis.totalSales),
      detail: formatGrowth(kpis.salesGrowth),
      icon: <RiseOutlined aria-hidden />,
    },
    {
      key: 'invoices',
      label: 'عدد الفواتير',
      value: formatNumber(kpis.invoiceCount),
      detail: formatGrowth(kpis.invoiceGrowth),
      icon: <FileTextOutlined aria-hidden />,
    },
    {
      key: 'customers',
      label: 'إجمالي العملاء',
      value: formatNumber(kpis.totalCustomers),
      detail: `${formatNumber(kpis.newCustomers)} عميل جديد في الفترة`,
      icon: <TeamOutlined aria-hidden />,
    },
    {
      key: 'products',
      label: 'إجمالي المنتجات',
      value: formatNumber(kpis.totalProducts),
      detail: `${formatNumber(kpis.lowStockCount)} منتج منخفض المخزون`,
      icon: <AppstoreOutlined aria-hidden />,
    },
  ]

  return (
    <section className="dashboard-kpis" aria-label="المؤشرات الرئيسية">
      {items.map((item) => (
        <AppCard key={item.key} className="dashboard-kpi">
          <div className="dashboard-kpi-icon">{item.icon}</div>
          <div className="dashboard-kpi-body">
            <span className="dashboard-kpi-label">{item.label}</span>
            <strong className="dashboard-kpi-value">{item.value}</strong>
            <span className="dashboard-kpi-detail">{item.detail}</span>
          </div>
        </AppCard>
      ))}
    </section>
  )
}

export default memo(KpiCards)
