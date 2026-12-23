// وسم حالة المنتج: موقوف صراحة، أو حالة المخزون المشتقة من الكمية
import AppTag from '../../components/data-display/AppTag'
import {
  PRODUCT_STATUS_LABELS,
  STOCK_STATE_LABELS,
  stockStateOf,
} from './mockProductsService'
import type { Product } from './mockProductsService'

const STOCK_COLORS = {
  available: 'green',
  low: 'warning',
  out: 'error',
} as const

function ProductStatusTag({ product }: { product: Product }) {
  if (product.status === 'inactive') {
    return <AppTag>{PRODUCT_STATUS_LABELS.inactive}</AppTag>
  }

  const stockState = stockStateOf(product)
  return (
    <AppTag color={STOCK_COLORS[stockState]}>
      {stockState === 'low' ? 'منخفض' : STOCK_STATE_LABELS[stockState]}
    </AppTag>
  )
}

export default ProductStatusTag
