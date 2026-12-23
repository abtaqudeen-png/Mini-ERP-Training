// خدمة بيانات المنتجات الوهمية PRODUCTS-001
//
// بيانات وهمية في ذاكرة التطبيق فقط لمرحلة تدريب الواجهات، معزولة عن
// الشاشة خلف واجهة خدمة (قائمة/إضافة/تعديل) تُستبدل لاحقًا بخدمة
// حقيقية دون تغيير الواجهة. الإضافات والتعديلات تبقى أثناء جلسة
// التطبيق الحالية ولا تُحفظ بعد إغلاقه.

export type ProductStatus = 'active' | 'inactive'

// حالة المخزون مشتقة من الكمية المتاحة، لا تُدخل يدويًا
export type StockState = 'available' | 'low' | 'out'

export interface Product {
  id: string
  code: string
  name: string
  category: string
  salePrice: number
  purchaseCost: number
  quantity: number
  status: ProductStatus
  createdAt: Date
  updatedAt: Date
}

export interface ProductInput {
  code: string
  name: string
  category: string
  salePrice: number
  purchaseCost: number
  quantity: number
  status: ProductStatus
}

export interface ProductsService {
  listProducts: () => Promise<Product[]>
  createProduct: (input: ProductInput) => Promise<Product>
  updateProduct: (id: string, input: ProductInput) => Promise<Product>
  // تعديل الكمية المتاحة بمقدار موجب أو سالب (خصم/إرجاع مخزون
  // فاتورة المبيعات SALES-INVOICE-001) مع رفض النزول دون الصفر
  adjustProductQuantity: (id: string, delta: number) => Promise<Product>
}

export const PRODUCT_CATEGORIES = [
  'قرطاسية ومستلزمات مكتبية',
  'أجهزة إلكترونية',
  'أثاث مكتبي',
  'شبكات واتصالات',
  'ضيافة وتنظيف',
  'أخرى',
] as const

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  active: 'نشط',
  inactive: 'موقوف',
}

// حد اعتبار المنتج منخفض المخزون، موحد مع لوحة التحكم
export const LOW_STOCK_THRESHOLD = 10

export function stockStateOf(product: Pick<Product, 'quantity'>): StockState {
  if (product.quantity <= 0) {
    return 'out'
  }
  if (product.quantity <= LOW_STOCK_THRESHOLD) {
    return 'low'
  }
  return 'available'
}

export const STOCK_STATE_LABELS: Record<StockState, string> = {
  available: 'متوفر',
  low: 'منخفض المخزون',
  out: 'نافد',
}

type SeedProduct = Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & {
  createdDaysAgo: number
}

const [STATIONERY, ELECTRONICS, FURNITURE, NETWORK, HOSPITALITY] =
  PRODUCT_CATEGORIES

const SEED_PRODUCTS: SeedProduct[] = [
  { code: 'SKU-001', name: 'ورق طباعة A4 — كرتون', category: STATIONERY, salePrice: 145, purchaseCost: 102, quantity: 86, status: 'active', createdDaysAgo: 400 },
  { code: 'SKU-002', name: 'حبر طابعة ليزر أسود', category: ELECTRONICS, salePrice: 320, purchaseCost: 228, quantity: 34, status: 'active', createdDaysAgo: 385 },
  { code: 'SKU-003', name: 'مجلد ملفات جلدي', category: STATIONERY, salePrice: 85, purchaseCost: 54, quantity: 4, status: 'active', createdDaysAgo: 370 },
  { code: 'SKU-004', name: 'دفتر ملاحظات فاخر', category: STATIONERY, salePrice: 45, purchaseCost: 27, quantity: 120, status: 'active', createdDaysAgo: 355 },
  { code: 'SKU-005', name: 'أقلام حبر — علبة 12', category: STATIONERY, salePrice: 60, purchaseCost: 38, quantity: 210, status: 'active', createdDaysAgo: 340 },
  { code: 'SKU-006', name: 'كرسي مكتبي مريح', category: FURNITURE, salePrice: 890, purchaseCost: 640, quantity: 18, status: 'active', createdDaysAgo: 325 },
  { code: 'SKU-007', name: 'مكتب خشبي 140سم', category: FURNITURE, salePrice: 1450, purchaseCost: 1050, quantity: 7, status: 'active', createdDaysAgo: 310 },
  { code: 'SKU-008', name: 'شاشة حاسوب 24 بوصة', category: ELECTRONICS, salePrice: 780, purchaseCost: 590, quantity: 26, status: 'active', createdDaysAgo: 295 },
  { code: 'SKU-009', name: 'لوحة مفاتيح لاسلكية', category: ELECTRONICS, salePrice: 210, purchaseCost: 145, quantity: 58, status: 'active', createdDaysAgo: 280 },
  { code: 'SKU-010', name: 'فأرة لاسلكية', category: ELECTRONICS, salePrice: 95, purchaseCost: 62, quantity: 0, status: 'active', createdDaysAgo: 265 },
  { code: 'SKU-011', name: 'طابعة ليزر ملونة', category: ELECTRONICS, salePrice: 1650, purchaseCost: 1280, quantity: 9, status: 'active', createdDaysAgo: 250 },
  { code: 'SKU-012', name: 'ماسح ضوئي مكتبي', category: ELECTRONICS, salePrice: 620, purchaseCost: 470, quantity: 14, status: 'active', createdDaysAgo: 238 },
  { code: 'SKU-013', name: 'خزانة ملفات معدنية', category: FURNITURE, salePrice: 540, purchaseCost: 395, quantity: 11, status: 'active', createdDaysAgo: 226 },
  { code: 'SKU-014', name: 'سبورة بيضاء 120×90', category: FURNITURE, salePrice: 380, purchaseCost: 265, quantity: 22, status: 'active', createdDaysAgo: 214 },
  { code: 'SKU-015', name: 'جهاز عرض ضوئي', category: ELECTRONICS, salePrice: 2100, purchaseCost: 1680, quantity: 5, status: 'active', createdDaysAgo: 202 },
  { code: 'SKU-016', name: 'سماعات رأس للمكالمات', category: ELECTRONICS, salePrice: 260, purchaseCost: 178, quantity: 47, status: 'active', createdDaysAgo: 190 },
  { code: 'SKU-017', name: 'قرص تخزين خارجي 1TB', category: ELECTRONICS, salePrice: 340, purchaseCost: 255, quantity: 63, status: 'active', createdDaysAgo: 178 },
  { code: 'SKU-018', name: 'ذاكرة USB 64GB', category: ELECTRONICS, salePrice: 55, purchaseCost: 34, quantity: 3, status: 'active', createdDaysAgo: 166 },
  { code: 'SKU-019', name: 'كابل شبكة — بكرة 100م', category: NETWORK, salePrice: 290, purchaseCost: 205, quantity: 29, status: 'active', createdDaysAgo: 154 },
  { code: 'SKU-020', name: 'موزع شبكة 8 منافذ', category: NETWORK, salePrice: 230, purchaseCost: 162, quantity: 41, status: 'active', createdDaysAgo: 142 },
  { code: 'SKU-021', name: 'نقطة وصول لاسلكية', category: NETWORK, salePrice: 410, purchaseCost: 300, quantity: 4, status: 'active', createdDaysAgo: 130 },
  { code: 'SKU-022', name: 'بطارية احتياطية UPS', category: ELECTRONICS, salePrice: 720, purchaseCost: 545, quantity: 16, status: 'active', createdDaysAgo: 118 },
  { code: 'SKU-023', name: 'مكيف هواء 18 ألف وحدة', category: FURNITURE, salePrice: 2650, purchaseCost: 2150, quantity: 6, status: 'inactive', createdDaysAgo: 106 },
  { code: 'SKU-024', name: 'آلة قهوة مكتبية', category: HOSPITALITY, salePrice: 560, purchaseCost: 410, quantity: 13, status: 'active', createdDaysAgo: 94 },
  { code: 'SKU-025', name: 'مبرد مياه', category: HOSPITALITY, salePrice: 640, purchaseCost: 480, quantity: 0, status: 'active', createdDaysAgo: 82 },
  { code: 'SKU-026', name: 'مناديل ورقية — كرتون', category: HOSPITALITY, salePrice: 72, purchaseCost: 48, quantity: 150, status: 'active', createdDaysAgo: 70 },
  { code: 'SKU-027', name: 'آلة حاسبة مكتبية', category: STATIONERY, salePrice: 120, purchaseCost: 82, quantity: 38, status: 'active', createdDaysAgo: 46 },
  { code: 'SKU-028', name: 'ساعة حائط رقمية', category: FURNITURE, salePrice: 175, purchaseCost: 118, quantity: 19, status: 'inactive', createdDaysAgo: 22 },
]

function buildSeedProducts(referenceDate: Date): Product[] {
  return SEED_PRODUCTS.map((seed, index) => {
    const createdAt = new Date(referenceDate)
    createdAt.setDate(createdAt.getDate() - seed.createdDaysAgo)
    const { createdDaysAgo: _ignored, ...fields } = seed
    return {
      ...fields,
      id: `product-${index + 1}`,
      createdAt,
      updatedAt: createdAt,
    }
  })
}

function normalizeInput(input: ProductInput): ProductInput {
  return {
    code: input.code.trim().toUpperCase(),
    name: input.name.trim(),
    category: input.category,
    salePrice: input.salePrice,
    purchaseCost: input.purchaseCost,
    quantity: Math.trunc(input.quantity),
    status: input.status,
  }
}

// تحقق خدمة البيانات نفسه حتى لا تعتمد السلامة على الواجهة وحدها
function assertValidValues(input: ProductInput) {
  if (!Number.isFinite(input.salePrice) || input.salePrice <= 0) {
    throw new Error('سعر البيع يجب أن يكون أكبر من صفر.')
  }
  if (!Number.isFinite(input.purchaseCost) || input.purchaseCost < 0) {
    throw new Error('تكلفة الشراء لا يمكن أن تكون سالبة.')
  }
  if (!Number.isFinite(input.quantity) || input.quantity < 0) {
    throw new Error('الكمية المتاحة لا يمكن أن تكون سالبة.')
  }
}

function delay(ms: number): Promise<void> {
  return ms > 0
    ? new Promise((resolve) => setTimeout(resolve, ms))
    : Promise.resolve()
}

// إنشاء خدمة منتجات وهمية مستقلة (تُستخدم في الاختبارات بحالة نظيفة)
export function createMockProductsService(
  initialProducts: Product[] = buildSeedProducts(new Date()),
  delayMs = 350,
): ProductsService {
  let products = initialProducts.map((product) => ({ ...product }))
  let sequence = products.length

  const assertUniqueCode = (code: string, excludeId?: string) => {
    const duplicate = products.some(
      (product) =>
        product.id !== excludeId &&
        product.code.toUpperCase() === code.toUpperCase(),
    )
    if (duplicate) {
      throw new Error('رمز المنتج مستخدم لمنتج آخر بالفعل.')
    }
  }

  return {
    async listProducts() {
      await delay(delayMs)
      return products.map((product) => ({ ...product }))
    },

    async createProduct(input) {
      await delay(delayMs)
      const normalized = normalizeInput(input)
      assertValidValues(normalized)
      assertUniqueCode(normalized.code)
      sequence += 1
      const now = new Date()
      const product: Product = {
        ...normalized,
        id: `product-${sequence}-${now.getTime()}`,
        createdAt: now,
        updatedAt: now,
      }
      products = [product, ...products]
      return { ...product }
    },

    async updateProduct(id, input) {
      await delay(delayMs)
      const existing = products.find((product) => product.id === id)
      if (!existing) {
        throw new Error('المنتج المطلوب غير موجود.')
      }
      const normalized = normalizeInput(input)
      assertValidValues(normalized)
      assertUniqueCode(normalized.code, id)
      const updated: Product = {
        ...existing,
        ...normalized,
        updatedAt: new Date(),
      }
      products = products.map((product) =>
        product.id === id ? updated : product,
      )
      return { ...updated }
    },

    async adjustProductQuantity(id, delta) {
      const existing = products.find((product) => product.id === id)
      if (!existing) {
        throw new Error('المنتج المطلوب غير موجود.')
      }
      const quantity = existing.quantity + Math.trunc(delta)
      if (quantity < 0) {
        throw new Error('الكمية المتاحة لا تكفي لهذا الخصم.')
      }
      const updated: Product = {
        ...existing,
        quantity,
        updatedAt: new Date(),
      }
      products = products.map((product) =>
        product.id === id ? updated : product,
      )
      return { ...updated }
    },
  }
}

// خدمة التطبيق الافتراضية: حالة واحدة أثناء جلسة التشغيل
export const mockProductsService = createMockProductsService()
