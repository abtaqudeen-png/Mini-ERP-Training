// خدمة مخزون فاتورة المبيعات SALES-INVOICE-001
//
// مستقلة عن الواجهة: تملك التحقق من التوفر لحظة الإصدار والخصم عند
// الإصدار فقط والإرجاع عند الإلغاء مرة واحدة. الخصم والإرجاع
// مرتبطان بمفتاح عملية الفاتورة، فتكرار الطلب لا يخصم ولا يرجع
// مرتين. في مرحلة البيانات الوهمية تعمل فوق خدمة المنتجات الحالية
// فيظهر الأثر فورًا في شاشة المنتجات أثناء الجلسة نفسها.

import { mockProductsService } from '../products/mockProductsService'
import type {
  Product,
  ProductsService,
} from '../products/mockProductsService'

export interface StockLine {
  productId: string
  quantity: number
}

export interface StockShortage {
  productId: string
  productName: string
  requested: number
  available: number
  reason: 'insufficient' | 'inactive' | 'out-of-stock' | 'not-found'
}

export interface InventoryService {
  // إعادة التحقق من التوفر الآن، وتعيد قائمة النواقص إن وجدت
  checkAvailability: (lines: StockLine[]) => Promise<StockShortage[]>
  // خصم الكميات مرة واحدة لمفتاح العملية؛ التكرار بلا أثر جديد
  deductStock: (lines: StockLine[], operationKey: string) => Promise<void>
  // إرجاع الكميات مرة واحدة لمفتاح عملية الإلغاء
  restoreStock: (lines: StockLine[], operationKey: string) => Promise<void>
}

const SHORTAGE_REASON_LABELS: Record<StockShortage['reason'], string> = {
  insufficient: 'الكمية المتاحة لا تكفي',
  inactive: 'المنتج موقوف',
  'out-of-stock': 'المنتج نافد',
  'not-found': 'المنتج غير موجود',
}

export function shortageMessage(shortage: StockShortage): string {
  return `${shortage.productName}: ${SHORTAGE_REASON_LABELS[shortage.reason]} (المطلوب ${shortage.requested}، المتاح ${shortage.available}).`
}

// تجميع كميات المنتج الواحد إن تكرر في أكثر من سطر
function aggregate(lines: StockLine[]): Map<string, number> {
  const totals = new Map<string, number>()
  for (const line of lines) {
    totals.set(line.productId, (totals.get(line.productId) ?? 0) + line.quantity)
  }
  return totals
}

export function createInventoryService(
  productsService: ProductsService,
): InventoryService {
  const deductedKeys = new Set<string>()
  const restoredKeys = new Set<string>()

  async function findShortages(lines: StockLine[]): Promise<StockShortage[]> {
    const products = await productsService.listProducts()
    const byId = new Map<string, Product>(
      products.map((product) => [product.id, product]),
    )
    const shortages: StockShortage[] = []
    for (const [productId, requested] of aggregate(lines)) {
      const product = byId.get(productId)
      if (!product) {
        shortages.push({
          productId,
          productName: productId,
          requested,
          available: 0,
          reason: 'not-found',
        })
      } else if (product.status !== 'active') {
        shortages.push({
          productId,
          productName: product.name,
          requested,
          available: product.quantity,
          reason: 'inactive',
        })
      } else if (product.quantity <= 0) {
        shortages.push({
          productId,
          productName: product.name,
          requested,
          available: 0,
          reason: 'out-of-stock',
        })
      } else if (requested > product.quantity) {
        shortages.push({
          productId,
          productName: product.name,
          requested,
          available: product.quantity,
          reason: 'insufficient',
        })
      }
    }
    return shortages
  }

  return {
    checkAvailability: findShortages,

    async deductStock(lines, operationKey) {
      if (deductedKeys.has(operationKey)) {
        return
      }
      const shortages = await findShortages(lines)
      if (shortages.length > 0) {
        throw new Error(shortages.map(shortageMessage).join(' '))
      }
      for (const [productId, quantity] of aggregate(lines)) {
        await productsService.adjustProductQuantity(productId, -quantity)
      }
      deductedKeys.add(operationKey)
    },

    async restoreStock(lines, operationKey) {
      if (restoredKeys.has(operationKey)) {
        return
      }
      for (const [productId, quantity] of aggregate(lines)) {
        await productsService.adjustProductQuantity(productId, quantity)
      }
      restoredKeys.add(operationKey)
    },
  }
}

// خدمة التطبيق الافتراضية فوق خدمة المنتجات الوهمية الحالية
export const mockInventoryService = createInventoryService(mockProductsService)
