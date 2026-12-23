// بيانات لوحة التحكم الوهمية (Mock Data) لمرحلة تدريب الواجهات
//
// مصدر البيانات منفصل تمامًا عن مكونات العرض: مجموعة عملاء ومنتجات
// وفواتير متناسقة مولّدة ببذرة ثابتة، فتكون النتائج نفسها في كل تشغيل
// واختبار. لا عمليات محاسبية حقيقية ولا ربط بخدمات في هذه المرحلة.

export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue'

export interface DashboardCustomer {
  id: string
  name: string
  city: string
  createdAt: Date
}

export interface DashboardProduct {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  createdAt: Date
}

export interface DashboardInvoiceItem {
  productId: string
  quantity: number
  unitPrice: number
}

export interface DashboardInvoice {
  id: string
  number: string
  customerId: string
  date: Date
  dueDate: Date
  status: InvoiceStatus
  items: DashboardInvoiceItem[]
}

export interface DashboardDataset {
  customers: DashboardCustomer[]
  products: DashboardProduct[]
  invoices: DashboardInvoice[]
  // تاريخ مرجعي تنتهي عنده كل الفترات الزمنية
  referenceDate: Date
}

// مولّد أرقام شبه عشوائية ببذرة ثابتة لثبات البيانات الوهمية
function createSeededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

const CUSTOMER_NAMES = [
  'مؤسسة النور التجارية',
  'شركة الأفق للتوريدات',
  'محلات السلامة',
  'مجموعة الرواد',
  'مؤسسة الخليج للتجارة',
  'شركة البناء الحديث',
  'مكتبة المعرفة',
  'مطاعم الضيافة',
  'صيدليات الشفاء',
  'مؤسسة التميز اللوجستية',
  'شركة الواحة للمياه',
  'محلات العائلة',
  'مؤسسة الإتقان للمقاولات',
  'شركة الساحل للمواد الغذائية',
  'مجموعة الفجر الطبية',
  'مؤسسة الربيع للزهور',
  'شركة التقنية المتقدمة',
  'محلات المدينة المنورة',
  'مؤسسة الحرمين للسفر',
  'شركة النخبة للسيارات',
  'مكتب الأعمال الاستشاري',
  'مؤسسة الجودة للصناعات',
  'شركة المدار للاتصالات',
  'محلات الهدى',
  'مجموعة الشروق',
  'مؤسسة البركة للعقارات',
  'شركة الريان للطاقة',
  'محلات الأصالة',
  'مؤسسة الصفا للتوزيع',
  'شركة القمة للتدريب',
  'مكتبة الأندلس',
  'مؤسسة الياسمين للعطور',
  'شركة البحار للشحن',
  'محلات النخيل',
  'مجموعة الوفاء',
  'مؤسسة الإبداع للإعلان',
  'شركة الأمان للحراسات',
  'محلات الوردة البيضاء',
  'مؤسسة الدانة للمجوهرات',
  'شركة المستقبل للتعليم',
  'مكتب الهندسة المتحدة',
  'مؤسسة الشمال للتبريد',
  'شركة الجنوب للزراعة',
  'محلات الزهراء',
  'مجموعة الإخاء',
  'مؤسسة التاج للملابس',
  'شركة الفرسان للرياضة',
  'محلات البستان',
]

const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة', 'الخبر']

const PRODUCT_NAMES: Array<[string, number]> = [
  ['ورق طباعة A4 — كرتون', 145],
  ['حبر طابعة ليزر أسود', 320],
  ['مجلد ملفات جلدي', 85],
  ['دفتر ملاحظات فاخر', 45],
  ['أقلام حبر — علبة 12', 60],
  ['كرسي مكتبي مريح', 890],
  ['مكتب خشبي 140سم', 1450],
  ['شاشة حاسوب 24 بوصة', 780],
  ['لوحة مفاتيح لاسلكية', 210],
  ['فأرة لاسلكية', 95],
  ['طابعة ليزر ملونة', 1650],
  ['ماسح ضوئي مكتبي', 620],
  ['خزانة ملفات معدنية', 540],
  ['سبورة بيضاء 120×90', 380],
  ['جهاز عرض ضوئي', 2100],
  ['سماعات رأس للمكالمات', 260],
  ['قرص تخزين خارجي 1TB', 340],
  ['ذاكرة USB 64GB', 55],
  ['كابل شبكة — بكرة 100م', 290],
  ['موزع شبكة 8 منافذ', 230],
  ['نقطة وصول لاسلكية', 410],
  ['بطارية احتياطية UPS', 720],
  ['مكيف هواء 18 ألف وحدة', 2650],
  ['ثلاجة مكتبية صغيرة', 980],
  ['آلة قهوة مكتبية', 560],
  ['مبرد مياه', 640],
  ['منظف أرضيات — جالون', 38],
  ['مناديل ورقية — كرتون', 72],
  ['أكواب ورقية — 1000 حبة', 95],
  ['أكياس تغليف — رزمة', 48],
  ['شريط لاصق عريض — 6 رول', 36],
  ['مقص مكتبي احترافي', 28],
  ['دباسة معدنية كبيرة', 65],
  ['خرامة ورق ثقيلة', 52],
  ['آلة حاسبة مكتبية', 120],
  ['ساعة حائط رقمية', 175],
]

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

// بناء مجموعة البيانات الوهمية حول تاريخ مرجعي (اليوم افتراضيًا)
// تمتد الفواتير عامين للخلف لتتوفر مقارنة للفترة السابقة في كل فلتر
export function buildMockDataset(
  referenceDate: Date = new Date(),
): DashboardDataset {
  const random = createSeededRandom(20261223)
  const reference = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
  )

  const customers: DashboardCustomer[] = CUSTOMER_NAMES.map((name, index) => ({
    id: `customer-${index + 1}`,
    name,
    city: CITIES[index % CITIES.length],
    // أقدم العملاء قبل عامين، وأحدثهم قبل أيام
    createdAt: addDays(
      reference,
      -Math.floor(2 + Math.pow(random(), 1.7) * 700),
    ),
  }))

  const products: DashboardProduct[] = PRODUCT_NAMES.map(
    ([name, price], index) => ({
      id: `product-${index + 1}`,
      name,
      sku: `SKU-${String(index + 1).padStart(3, '0')}`,
      price,
      // مخزون متفاوت، وبعض المنتجات منخفضة المخزون عمدًا
      stock:
        index % 7 === 3
          ? Math.floor(random() * 6)
          : Math.floor(15 + random() * 240),
      createdAt: addDays(
        reference,
        -Math.floor(3 + Math.pow(random(), 1.6) * 690),
      ),
    }),
  )

  const invoices: DashboardInvoice[] = []
  let invoiceSequence = 0

  for (let dayOffset = 729; dayOffset >= 0; dayOffset -= 1) {
    const date = addDays(reference, -dayOffset)
    // نمو تدريجي في حجم المبيعات عبر العامين مع تذبذب أسبوعي
    const growthFactor = 0.55 + (729 - dayOffset) / 729
    const weekdayFactor = [0, 1, 2, 3, 4].includes(date.getDay()) ? 1 : 0.35
    const expected = 1.6 * growthFactor * weekdayFactor
    let count = Math.floor(expected + random() * 1.6)
    // ضمان نشاط حديث ظاهر في أقصر فترة
    if (dayOffset < 30 && count === 0) {
      count = 1
    }

    for (let i = 0; i < count; i += 1) {
      invoiceSequence += 1
      const customer =
        customers[Math.floor(random() * customers.length)]
      const itemCount = 1 + Math.floor(random() * 4)
      const items: DashboardInvoiceItem[] = []
      const usedProducts = new Set<string>()

      for (let j = 0; j < itemCount; j += 1) {
        const product = products[Math.floor(random() * products.length)]
        if (usedProducts.has(product.id)) {
          continue
        }
        usedProducts.add(product.id)
        items.push({
          productId: product.id,
          quantity: 1 + Math.floor(random() * 10),
          unitPrice: product.price,
        })
      }

      const dueDate = addDays(date, 14 + Math.floor(random() * 17))
      // أغلب الفواتير مدفوعة، وما تجاوز استحقاقه ولم يُدفع فهو متأخر
      let status: InvoiceStatus = 'paid'
      if (random() > 0.68) {
        status = dueDate < reference ? 'overdue' : 'unpaid'
      }

      invoices.push({
        id: `invoice-${invoiceSequence}`,
        number: `INV-${String(invoiceSequence).padStart(4, '0')}`,
        customerId: customer.id,
        date,
        dueDate,
        status,
        items,
      })
    }
  }

  return { customers, products, invoices, referenceDate: reference }
}

export function invoiceTotal(invoice: DashboardInvoice): number {
  return invoice.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )
}
