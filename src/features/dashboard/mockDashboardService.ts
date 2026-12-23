// خدمة بيانات لوحة التحكم الوهمية DASH-001
//
// تجمّع البيانات الوهمية من dashboardData حسب الفترة الزمنية المختارة
// وتعيد مؤشرات جاهزة للعرض، معزولة عن مكونات الشاشة ليُستبدل مصدرها
// لاحقًا بخدمة حقيقية دون تغيير العرض.
import {
  buildMockDataset,
  invoiceTotal,
} from './dashboardData'
import type {
  DashboardDataset,
  DashboardInvoice,
  InvoiceStatus,
} from './dashboardData'

export type DashboardPeriod = '7d' | '30d' | '90d' | '12m'

export const DASHBOARD_PERIODS: Array<{
  value: DashboardPeriod
  label: string
  days: number
}> = [
  { value: '7d', label: 'آخر 7 أيام', days: 7 },
  { value: '30d', label: 'آخر 30 يومًا', days: 30 },
  { value: '90d', label: 'آخر 3 أشهر', days: 90 },
  { value: '12m', label: 'آخر 12 شهرًا', days: 365 },
]

export interface SalesPoint {
  label: string
  current: number
  previous: number
}

export interface StatusSummary {
  count: number
  amount: number
}

export interface DashboardData {
  period: DashboardPeriod
  periodLabel: string
  isEmpty: boolean
  kpis: {
    totalSales: number
    salesGrowth: number | null
    invoiceCount: number
    invoiceGrowth: number | null
    totalCustomers: number
    newCustomers: number
    totalProducts: number
    lowStockCount: number
  }
  sales: {
    series: SalesPoint[]
    total: number
    previousTotal: number
    growth: number | null
    averageDaily: number
  }
  invoices: {
    paid: StatusSummary
    unpaid: StatusSummary
    overdue: StatusSummary
    dueAmount: number
    collectionRate: number
    outstanding: Array<{
      id: string
      number: string
      customerName: string
      dueDate: Date
      status: InvoiceStatus
      total: number
    }>
  }
  customers: {
    total: number
    newCount: number
    top: Array<{
      id: string
      name: string
      city: string
      invoiceCount: number
      total: number
    }>
  }
  products: {
    total: number
    lowStockCount: number
    bestSellers: Array<{
      id: string
      name: string
      quantity: number
      revenue: number
    }>
    lowStock: Array<{
      id: string
      name: string
      sku: string
      stock: number
    }>
  }
  activity: Array<{
    id: string
    kind: 'invoice' | 'customer' | 'product'
    title: string
    detail: string
    date: Date
  }>
}

// حد اعتبار المنتج منخفض المخزون
export const LOW_STOCK_THRESHOLD = 10

function periodDays(period: DashboardPeriod): number {
  return DASHBOARD_PERIODS.find((item) => item.value === period)?.days ?? 30
}

function growth(current: number, previous: number): number | null {
  if (previous === 0) {
    return null
  }
  return ((current - previous) / previous) * 100
}

function inWindow(date: Date, end: Date, days: number, offsetDays = 0) {
  const windowEnd = new Date(end)
  windowEnd.setDate(windowEnd.getDate() - offsetDays)
  const windowStart = new Date(windowEnd)
  windowStart.setDate(windowStart.getDate() - days)
  return date > windowStart && date <= windowEnd
}

const dayLabel = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: 'numeric',
  month: 'numeric',
})
const weekdayLabel = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  weekday: 'short',
})
const monthLabel = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  month: 'short',
})

// تقسيم الفترة إلى نقاط رسم: يومية للفترات القصيرة، أسبوعية لثلاثة
// أشهر، وشهرية لعام، مع نقطة مقابلة من الفترة السابقة للمقارنة
function buildSalesSeries(
  invoices: DashboardInvoice[],
  referenceDate: Date,
  period: DashboardPeriod,
): SalesPoint[] {
  const days = periodDays(period)
  const bucketCount = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 13 : 12
  const bucketDays = days / bucketCount
  const series: SalesPoint[] = []

  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    const bucketEndOffset = days - (bucket + 1) * bucketDays
    const sumWindow = (offsetDays: number) =>
      invoices
        .filter((invoice) =>
          inWindow(
            invoice.date,
            referenceDate,
            bucketDays,
            bucketEndOffset + offsetDays,
          ),
        )
        .reduce((sum, invoice) => sum + invoiceTotal(invoice), 0)

    const labelDate = new Date(referenceDate)
    labelDate.setDate(labelDate.getDate() - bucketEndOffset)
    const label =
      period === '7d'
        ? weekdayLabel.format(labelDate)
        : period === '12m'
          ? monthLabel.format(labelDate)
          : dayLabel.format(labelDate)

    series.push({
      label,
      current: sumWindow(0),
      previous: sumWindow(days),
    })
  }

  return series
}

// تجميع مؤشرات لوحة التحكم لفترة زمنية من مجموعة بيانات معطاة
export function buildDashboardData(
  period: DashboardPeriod,
  dataset: DashboardDataset = buildMockDataset(),
): DashboardData {
  const days = periodDays(period)
  const { referenceDate } = dataset
  const periodLabel =
    DASHBOARD_PERIODS.find((item) => item.value === period)?.label ?? ''

  const currentInvoices = dataset.invoices.filter((invoice) =>
    inWindow(invoice.date, referenceDate, days),
  )
  const previousInvoices = dataset.invoices.filter((invoice) =>
    inWindow(invoice.date, referenceDate, days, days),
  )
  const totalSales = currentInvoices.reduce(
    (sum, invoice) => sum + invoiceTotal(invoice),
    0,
  )
  const previousSales = previousInvoices.reduce(
    (sum, invoice) => sum + invoiceTotal(invoice),
    0,
  )

  const customerName = new Map(
    dataset.customers.map((customer) => [customer.id, customer.name]),
  )
  const productName = new Map(
    dataset.products.map((product) => [product.id, product.name]),
  )

  const statusSummary = (status: InvoiceStatus): StatusSummary => {
    const matched = currentInvoices.filter(
      (invoice) => invoice.status === status,
    )
    return {
      count: matched.length,
      amount: matched.reduce(
        (sum, invoice) => sum + invoiceTotal(invoice),
        0,
      ),
    }
  }
  const paid = statusSummary('paid')
  const unpaid = statusSummary('unpaid')
  const overdue = statusSummary('overdue')

  const newCustomers = dataset.customers.filter((customer) =>
    inWindow(customer.createdAt, referenceDate, days),
  ).length

  // أبرز العملاء بمبيعات الفترة
  const customerTotals = new Map<
    string,
    { invoiceCount: number; total: number }
  >()
  for (const invoice of currentInvoices) {
    const entry = customerTotals.get(invoice.customerId) ?? {
      invoiceCount: 0,
      total: 0,
    }
    entry.invoiceCount += 1
    entry.total += invoiceTotal(invoice)
    customerTotals.set(invoice.customerId, entry)
  }
  const topCustomers = [...customerTotals.entries()]
    .map(([id, entry]) => {
      const customer = dataset.customers.find((item) => item.id === id)
      return {
        id,
        name: customer?.name ?? 'عميل',
        city: customer?.city ?? '',
        invoiceCount: entry.invoiceCount,
        total: entry.total,
      }
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)

  // المنتجات الأكثر مبيعًا في الفترة بالكمية
  const productTotals = new Map<
    string,
    { quantity: number; revenue: number }
  >()
  for (const invoice of currentInvoices) {
    for (const item of invoice.items) {
      const entry = productTotals.get(item.productId) ?? {
        quantity: 0,
        revenue: 0,
      }
      entry.quantity += item.quantity
      entry.revenue += item.quantity * item.unitPrice
      productTotals.set(item.productId, entry)
    }
  }
  const bestSellers = [...productTotals.entries()]
    .map(([id, entry]) => ({
      id,
      name: productName.get(id) ?? 'منتج',
      quantity: entry.quantity,
      revenue: entry.revenue,
    }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  const lowStock = dataset.products
    .filter((product) => product.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6)
    .map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      stock: product.stock,
    }))

  // النشاط الأخير: أحدث الفواتير والعملاء والمنتجات مدمجة زمنيًا
  const activity: DashboardData['activity'] = [
    ...[...dataset.invoices]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5)
      .map((invoice) => ({
        id: invoice.id,
        kind: 'invoice' as const,
        title: `فاتورة ${invoice.number}`,
        detail: customerName.get(invoice.customerId) ?? 'عميل',
        date: invoice.date,
      })),
    ...[...dataset.customers]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 3)
      .map((customer) => ({
        id: customer.id,
        kind: 'customer' as const,
        title: `عميل جديد: ${customer.name}`,
        detail: customer.city,
        date: customer.createdAt,
      })),
    ...[...dataset.products]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 3)
      .map((product) => ({
        id: product.id,
        kind: 'product' as const,
        title: `منتج جديد: ${product.name}`,
        detail: product.sku,
        date: product.createdAt,
      })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8)

  return {
    period,
    periodLabel,
    isEmpty:
      dataset.invoices.length === 0 &&
      dataset.customers.length === 0 &&
      dataset.products.length === 0,
    kpis: {
      totalSales,
      salesGrowth: growth(totalSales, previousSales),
      invoiceCount: currentInvoices.length,
      invoiceGrowth: growth(currentInvoices.length, previousInvoices.length),
      totalCustomers: dataset.customers.length,
      newCustomers,
      totalProducts: dataset.products.length,
      lowStockCount: dataset.products.filter(
        (product) => product.stock <= LOW_STOCK_THRESHOLD,
      ).length,
    },
    sales: {
      series: buildSalesSeries(dataset.invoices, referenceDate, period),
      total: totalSales,
      previousTotal: previousSales,
      growth: growth(totalSales, previousSales),
      averageDaily: days > 0 ? totalSales / days : 0,
    },
    invoices: {
      paid,
      unpaid,
      overdue,
      dueAmount: unpaid.amount + overdue.amount,
      collectionRate:
        totalSales > 0 ? (paid.amount / totalSales) * 100 : 0,
      outstanding: currentInvoices
        .filter((invoice) => invoice.status !== 'paid')
        .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
        .slice(0, 5)
        .map((invoice) => ({
          id: invoice.id,
          number: invoice.number,
          customerName: customerName.get(invoice.customerId) ?? 'عميل',
          dueDate: invoice.dueDate,
          status: invoice.status,
          total: invoiceTotal(invoice),
        })),
    },
    customers: {
      total: dataset.customers.length,
      newCount: newCustomers,
      top: topCustomers,
    },
    products: {
      total: dataset.products.length,
      lowStockCount: dataset.products.filter(
        (product) => product.stock <= LOW_STOCK_THRESHOLD,
      ).length,
      bestSellers,
      lowStock,
    },
    activity,
  }
}

// جلب بيانات لوحة التحكم مع تأخير قصير يحاكي طلبًا حقيقيًا
export async function fetchDashboardData(
  period: DashboardPeriod,
  delayMs = 450,
): Promise<DashboardData> {
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }
  return buildDashboardData(period)
}
