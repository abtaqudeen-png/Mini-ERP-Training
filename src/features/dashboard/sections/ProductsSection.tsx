// قسم المنتجات والمخزون: الإجمالي والأكثر مبيعًا ومنخفضة المخزون
import { memo } from 'react'

import AppEmpty from '../../../components/data-display/AppEmpty'
import AppTable from '../../../components/data-display/AppTable'
import type { AppTableColumns } from '../../../components/data-display/AppTable'
import AppTag from '../../../components/data-display/AppTag'
import {
  formatCurrency,
  formatNumber,
} from '../format'
import type { DashboardData } from '../mockDashboardService'
import SectionStats from './SectionStats'

type BestSeller = DashboardData['products']['bestSellers'][number]
type LowStockProduct = DashboardData['products']['lowStock'][number]

const bestSellerColumns: AppTableColumns<BestSeller> = [
  { title: 'المنتج', dataIndex: 'name', key: 'name' },
  {
    title: 'الكمية المباعة',
    dataIndex: 'quantity',
    key: 'quantity',
    render: (value: number) => formatNumber(value),
  },
  {
    title: 'الإيراد',
    dataIndex: 'revenue',
    key: 'revenue',
    render: (value: number) => formatCurrency(value),
  },
]

const lowStockColumns: AppTableColumns<LowStockProduct> = [
  { title: 'المنتج', dataIndex: 'name', key: 'name' },
  { title: 'الرمز', dataIndex: 'sku', key: 'sku' },
  {
    title: 'المخزون المتبقي',
    dataIndex: 'stock',
    key: 'stock',
    render: (value: number) => (
      <AppTag color={value === 0 ? 'error' : 'warning'}>
        {formatNumber(value)}
      </AppTag>
    ),
  },
]

function ProductsSection({
  products,
}: {
  products: DashboardData['products']
}) {
  return (
    <div className="dashboard-section-body">
      <SectionStats
        stats={[
          { label: 'إجمالي المنتجات', value: formatNumber(products.total) },
          {
            label: 'منتجات منخفضة المخزون',
            value: formatNumber(products.lowStockCount),
            tone: products.lowStockCount > 0 ? 'warning' : 'success',
          },
        ]}
      />

      <div className="dashboard-two-columns">
        <div>
          <h3 className="dashboard-subtitle">الأكثر مبيعًا في الفترة</h3>
          {products.bestSellers.length === 0 ? (
            <AppEmpty description="لا توجد مبيعات منتجات في هذه الفترة" />
          ) : (
            <AppTable<BestSeller>
              columns={bestSellerColumns}
              dataSource={products.bestSellers}
              pagination={false}
              size="small"
            />
          )}
        </div>

        <div>
          <h3 className="dashboard-subtitle">منخفضة المخزون</h3>
          {products.lowStock.length === 0 ? (
            <AppEmpty description="لا توجد منتجات منخفضة المخزون" />
          ) : (
            <AppTable<LowStockProduct>
              columns={lowStockColumns}
              dataSource={products.lowStock}
              pagination={false}
              size="small"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default memo(ProductsSection)
