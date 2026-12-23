// قسم تحليل المبيعات: رسم التطور ومقارنة الفترة السابقة
import { memo } from 'react'

import {
  formatCurrency,
  formatGrowth,
} from '../format'
import type { DashboardData } from '../mockDashboardService'
import SalesChart from '../SalesChart'
import SectionStats from './SectionStats'

interface SalesSectionProps {
  sales: DashboardData['sales']
  periodLabel: string
}

function SalesSection({ sales, periodLabel }: SalesSectionProps) {
  return (
    <div className="dashboard-section-body">
      <SectionStats
        stats={[
          {
            label: 'مبيعات الفترة',
            value: formatCurrency(sales.total),
          },
          {
            label: 'الفترة السابقة',
            value: formatCurrency(sales.previousTotal),
          },
          {
            label: 'النمو',
            value:
              sales.growth === null
                ? '—'
                : formatGrowth(sales.growth).replace(
                    ' عن الفترة السابقة',
                    '',
                  ),
            tone:
              sales.growth !== null && sales.growth < 0
                ? 'error'
                : 'success',
          },
          {
            label: 'المتوسط اليومي',
            value: formatCurrency(sales.averageDaily),
          },
        ]}
      />
      <SalesChart sales={sales} periodLabel={periodLabel} />
    </div>
  )
}

export default memo(SalesSection)
