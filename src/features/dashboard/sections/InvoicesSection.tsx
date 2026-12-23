// قسم الفواتير والتحصيلات: الحالات والمبالغ المستحقة وأقرب الاستحقاقات
import { memo } from 'react'
import { Progress } from 'antd'

import AppEmpty from '../../../components/data-display/AppEmpty'
import AppTable from '../../../components/data-display/AppTable'
import type { AppTableColumns } from '../../../components/data-display/AppTable'
import AppTag from '../../../components/data-display/AppTag'
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
} from '../format'
import type { DashboardData } from '../mockDashboardService'
import SectionStats from './SectionStats'

type OutstandingInvoice = DashboardData['invoices']['outstanding'][number]

const STATUS_LABELS: Record<OutstandingInvoice['status'], string> = {
  paid: 'مدفوعة',
  unpaid: 'غير مدفوعة',
  overdue: 'متأخرة',
}

const columns: AppTableColumns<OutstandingInvoice> = [
  { title: 'رقم الفاتورة', dataIndex: 'number', key: 'number' },
  { title: 'العميل', dataIndex: 'customerName', key: 'customerName' },
  {
    title: 'تاريخ الاستحقاق',
    dataIndex: 'dueDate',
    key: 'dueDate',
    render: (value: Date) => formatDate(value),
  },
  {
    title: 'الحالة',
    dataIndex: 'status',
    key: 'status',
    render: (status: OutstandingInvoice['status']) => (
      <AppTag color={status === 'overdue' ? 'error' : 'warning'}>
        {STATUS_LABELS[status]}
      </AppTag>
    ),
  },
  {
    title: 'المبلغ',
    dataIndex: 'total',
    key: 'total',
    render: (value: number) => formatCurrency(value),
  },
]

function InvoicesSection({
  invoices,
}: {
  invoices: DashboardData['invoices']
}) {
  return (
    <div className="dashboard-section-body">
      <SectionStats
        stats={[
          {
            label: 'مدفوعة',
            value: `${formatNumber(invoices.paid.count)} — ${formatCurrency(invoices.paid.amount)}`,
            tone: 'success',
          },
          {
            label: 'غير مدفوعة',
            value: `${formatNumber(invoices.unpaid.count)} — ${formatCurrency(invoices.unpaid.amount)}`,
            tone: 'warning',
          },
          {
            label: 'متأخرة',
            value: `${formatNumber(invoices.overdue.count)} — ${formatCurrency(invoices.overdue.amount)}`,
            tone: 'error',
          },
          {
            label: 'إجمالي المستحق',
            value: formatCurrency(invoices.dueAmount),
          },
        ]}
      />

      <div className="collection-rate">
        <div className="collection-rate-header">
          <span>نسبة التحصيل في الفترة</span>
          <strong>{formatPercent(invoices.collectionRate)}</strong>
        </div>
        <Progress
          percent={Math.round(invoices.collectionRate)}
          showInfo={false}
          strokeColor="var(--color-primary)"
          aria-label={`نسبة التحصيل ${formatPercent(invoices.collectionRate)}`}
        />
      </div>

      <h3 className="dashboard-subtitle">أقرب الفواتير المستحقة</h3>
      {invoices.outstanding.length === 0 ? (
        <AppEmpty description="لا توجد فواتير مستحقة في هذه الفترة" />
      ) : (
        <AppTable<OutstandingInvoice>
          columns={columns}
          dataSource={invoices.outstanding}
          pagination={false}
          size="small"
        />
      )}
    </div>
  )
}

export default memo(InvoicesSection)
