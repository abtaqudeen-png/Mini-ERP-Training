// اختبارات خدمة بيانات لوحة التحكم الوهمية DASH-001
import { describe, expect, it } from 'vitest'

import { buildMockDataset } from '../../../src/features/dashboard/dashboardData'
import {
  buildDashboardData,
  fetchDashboardData,
} from '../../../src/features/dashboard/mockDashboardService'

const referenceDate = new Date(2026, 11, 23, 12)
const dataset = buildMockDataset(referenceDate)

describe('خدمة بيانات لوحة التحكم الوهمية', () => {
  it('تجمع المؤشرات الرئيسية والأقسام الخمسة لفترة 30 يومًا', () => {
    const data = buildDashboardData('30d', dataset)

    expect(data.isEmpty).toBe(false)
    expect(data.kpis.totalSales).toBeGreaterThan(0)
    expect(data.kpis.invoiceCount).toBeGreaterThan(0)
    expect(data.kpis.totalCustomers).toBe(dataset.customers.length)
    expect(data.kpis.totalProducts).toBe(dataset.products.length)
    expect(data.sales.series).toHaveLength(30)
    expect(data.sales.total).toBe(data.kpis.totalSales)
    expect(data.customers.top.length).toBeGreaterThan(0)
    expect(data.products.bestSellers.length).toBeGreaterThan(0)
    expect(data.activity.length).toBeGreaterThan(0)
  })

  it('تتسق حالات الفواتير مع إجمالي المبيعات والمستحق', () => {
    const data = buildDashboardData('90d', dataset)
    const { paid, unpaid, overdue } = data.invoices

    expect(paid.count + unpaid.count + overdue.count).toBe(
      data.kpis.invoiceCount,
    )
    expect(paid.amount + unpaid.amount + overdue.amount).toBeCloseTo(
      data.kpis.totalSales,
    )
    expect(data.invoices.dueAmount).toBe(unpaid.amount + overdue.amount)
    expect(data.invoices.collectionRate).toBeGreaterThan(0)
    expect(data.invoices.collectionRate).toBeLessThanOrEqual(100)
  })

  it('يؤثر الفلتر الزمني على المؤشرات ونقاط الرسم', () => {
    const week = buildDashboardData('7d', dataset)
    const month = buildDashboardData('30d', dataset)
    const year = buildDashboardData('12m', dataset)

    expect(week.sales.series).toHaveLength(7)
    expect(month.sales.series).toHaveLength(30)
    expect(year.sales.series).toHaveLength(12)
    expect(week.kpis.invoiceCount).toBeLessThan(month.kpis.invoiceCount)
    expect(month.kpis.invoiceCount).toBeLessThan(year.kpis.invoiceCount)
    expect(week.kpis.totalSales).toBeLessThan(year.kpis.totalSales)
    // مقارنة الفترة السابقة متوفرة حتى في أطول فترة
    expect(year.sales.previousTotal).toBeGreaterThan(0)
    expect(year.sales.growth).not.toBeNull()
  })

  it('تعيد حالة فراغ عند غياب البيانات', () => {
    const data = buildDashboardData('30d', {
      customers: [],
      products: [],
      invoices: [],
      referenceDate,
    })

    expect(data.isEmpty).toBe(true)
    expect(data.kpis.totalSales).toBe(0)
    expect(data.activity).toHaveLength(0)
  })

  it('تجلب البيانات دون تأخير عند طلب ذلك في الاختبارات', async () => {
    const data = await fetchDashboardData('7d', 0)

    expect(data.period).toBe('7d')
    expect(data.periodLabel).toBe('آخر 7 أيام')
  })
})
