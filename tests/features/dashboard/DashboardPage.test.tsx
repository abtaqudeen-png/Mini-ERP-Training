// اختبارات شاشة لوحة التحكم DASH-001
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import { buildMockDataset } from '../../../src/features/dashboard/dashboardData'
import DashboardPage from '../../../src/features/dashboard/DashboardPage'
import { buildDashboardData } from '../../../src/features/dashboard/mockDashboardService'
import type {
  DashboardData,
  DashboardPeriod,
} from '../../../src/features/dashboard/mockDashboardService'

const dataset = buildMockDataset(new Date(2026, 11, 23, 12))
const STORAGE_KEY = 'mini-erp-dashboard-open-sections-v1'

function renderDashboard(
  loadData: (period: DashboardPeriod) => Promise<DashboardData> = async (
    period,
  ) => buildDashboardData(period, dataset),
) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <DashboardPage loadData={loadData} />
    </ConfigProvider>,
  )
}

describe('شاشة لوحة التحكم DASH-001', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('تعرض حالة التحميل أثناء جلب البيانات', () => {
    renderDashboard(() => new Promise<DashboardData>(() => {}))

    expect(screen.getByRole('status')).toHaveTextContent(
      'جارٍ تحميل بيانات لوحة التحكم…',
    )
    expect(
      screen.getByRole('heading', { name: 'لوحة التحكم' }),
    ).toBeInTheDocument()
  })

  it('تعرض البطاقات الأربع والأقسام الخمسة والرسم البياني', async () => {
    renderDashboard()

    const kpis = await screen.findByRole('region', {
      name: 'المؤشرات الرئيسية',
    })
    expect(within(kpis).getByText('إجمالي المبيعات')).toBeInTheDocument()
    expect(within(kpis).getByText('عدد الفواتير')).toBeInTheDocument()
    expect(within(kpis).getByText('إجمالي العملاء')).toBeInTheDocument()
    expect(within(kpis).getByText('إجمالي المنتجات')).toBeInTheDocument()

    for (const title of [
      'تحليل المبيعات',
      'الفواتير والتحصيلات',
      'العملاء',
      'المنتجات والمخزون',
      'النشاط الأخير',
    ]) {
      expect(screen.getByRole('button', { name: title })).toBeInTheDocument()
    }

    expect(
      screen.getByRole('img', { name: /رسم تطور المبيعات/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('أبرز العملاء في الفترة')).toBeInTheDocument()
    expect(screen.getByText('الأكثر مبيعًا في الفترة')).toBeInTheDocument()
  })

  it('يطبق الفلتر الزمني على البيانات والرسم وزر التحديث يعيد الجلب', async () => {
    const user = userEvent.setup()
    const loadData = vi.fn(async (period: DashboardPeriod) =>
      buildDashboardData(period, dataset),
    )
    renderDashboard(loadData)

    await screen.findByRole('region', { name: 'المؤشرات الرئيسية' })
    expect(loadData).toHaveBeenCalledWith('30d')

    // تغيير الفترة إلى آخر 7 أيام
    await user.click(screen.getByLabelText('الفترة الزمنية'))
    await user.click(await screen.findByText('آخر 7 أيام'))

    expect(loadData).toHaveBeenCalledWith('7d')
    expect(
      await screen.findByRole('img', { name: /آخر 7 أيام/ }),
    ).toBeInTheDocument()

    // زر تحديث البيانات يعيد جلب الفترة الحالية
    const callsBefore = loadData.mock.calls.length
    await user.click(screen.getByRole('button', { name: /تحديث البيانات/ }))
    expect(loadData.mock.calls.length).toBe(callsBefore + 1)
    expect(loadData).toHaveBeenLastCalledWith('7d')
  })

  it('يطوي الأقسام ويوسعها منفردة وجميعًا', async () => {
    const user = userEvent.setup()
    renderDashboard()
    await screen.findByRole('region', { name: 'المؤشرات الرئيسية' })

    const customersHeader = screen.getByRole('button', { name: 'العملاء' })
    expect(customersHeader).toHaveAttribute('aria-expanded', 'false')

    await user.click(customersHeader)
    expect(customersHeader).toHaveAttribute('aria-expanded', 'true')

    await user.click(
      screen.getByRole('button', { name: 'توسيع جميع الأقسام' }),
    )
    for (const title of [
      'تحليل المبيعات',
      'الفواتير والتحصيلات',
      'العملاء',
      'المنتجات والمخزون',
      'النشاط الأخير',
    ]) {
      expect(screen.getByRole('button', { name: title })).toHaveAttribute(
        'aria-expanded',
        'true',
      )
    }

    await user.click(screen.getByRole('button', { name: 'طي جميع الأقسام' }))
    for (const title of [
      'تحليل المبيعات',
      'الفواتير والتحصيلات',
      'العملاء',
      'المنتجات والمخزون',
      'النشاط الأخير',
    ]) {
      expect(screen.getByRole('button', { name: title })).toHaveAttribute(
        'aria-expanded',
        'false',
      )
    }
  })

  it('يحفظ تفضيلات الأقسام ويستعيدها عند إعادة فتح الشاشة', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(['activity']))

    const first = renderDashboard()
    await screen.findByRole('region', { name: 'المؤشرات الرئيسية' })

    // الاستعادة: النشاط الأخير مفتوح والمبيعات مطوية خلاف الافتراضي
    expect(screen.getByRole('button', { name: 'النشاط الأخير' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('button', { name: 'تحليل المبيعات' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    // توسيع قسم يحفظ التفضيل الجديد
    await user.click(screen.getByRole('button', { name: 'تحليل المبيعات' }))
    expect(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]'),
    ).toEqual(expect.arrayContaining(['activity', 'sales']))

    // إعادة الفتح تستعيد التفضيل المحفوظ
    first.unmount()
    renderDashboard()
    await screen.findByRole('region', { name: 'المؤشرات الرئيسية' })
    expect(screen.getByRole('button', { name: 'تحليل المبيعات' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('تعرض حالة الخطأ مع إعادة المحاولة', async () => {
    const user = userEvent.setup()
    const loadData = vi
      .fn<(period: DashboardPeriod) => Promise<DashboardData>>()
      .mockRejectedValueOnce(new Error('network'))
      .mockImplementation(async (period) =>
        buildDashboardData(period, dataset),
      )
    renderDashboard(loadData)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر تحميل بيانات لوحة التحكم',
    )

    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))

    expect(
      await screen.findByRole('region', { name: 'المؤشرات الرئيسية' }),
    ).toBeInTheDocument()
  })

  it('تعرض حالة الفراغ عند غياب البيانات', async () => {
    renderDashboard(async (period) =>
      buildDashboardData(period, {
        customers: [],
        products: [],
        invoices: [],
        referenceDate: dataset.referenceDate,
      }),
    )

    expect(
      await screen.findByText('لا توجد بيانات لعرضها في لوحة التحكم بعد'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'المؤشرات الرئيسية' }),
    ).not.toBeInTheDocument()
  })
})
