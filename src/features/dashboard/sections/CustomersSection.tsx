// قسم العملاء: الإجمالي والجدد في الفترة وأبرز العملاء بالمبيعات
import { memo } from 'react'

import AppEmpty from '../../../components/data-display/AppEmpty'
import AppTable from '../../../components/data-display/AppTable'
import type { AppTableColumns } from '../../../components/data-display/AppTable'
import {
  formatCurrency,
  formatNumber,
} from '../format'
import type { DashboardData } from '../mockDashboardService'
import SectionStats from './SectionStats'

type TopCustomer = DashboardData['customers']['top'][number]

const columns: AppTableColumns<TopCustomer> = [
  { title: 'العميل', dataIndex: 'name', key: 'name' },
  { title: 'المدينة', dataIndex: 'city', key: 'city' },
  {
    title: 'عدد الفواتير',
    dataIndex: 'invoiceCount',
    key: 'invoiceCount',
    render: (value: number) => formatNumber(value),
  },
  {
    title: 'إجمالي المشتريات',
    dataIndex: 'total',
    key: 'total',
    render: (value: number) => formatCurrency(value),
  },
]

function CustomersSection({
  customers,
}: {
  customers: DashboardData['customers']
}) {
  return (
    <div className="dashboard-section-body">
      <SectionStats
        stats={[
          { label: 'إجمالي العملاء', value: formatNumber(customers.total) },
          {
            label: 'عملاء جدد في الفترة',
            value: formatNumber(customers.newCount),
            tone: 'success',
          },
        ]}
      />

      <h3 className="dashboard-subtitle">أبرز العملاء في الفترة</h3>
      {customers.top.length === 0 ? (
        <AppEmpty description="لا توجد مبيعات عملاء في هذه الفترة" />
      ) : (
        <AppTable<TopCustomer>
          columns={columns}
          dataSource={customers.top}
          pagination={false}
          size="small"
        />
      )}
    </div>
  )
}

export default memo(CustomersSection)
