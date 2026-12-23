// شاشة لوحة التحكم DASH-001
//
// رأس بالعنوان والفلتر الزمني وزر التحديث، أربع بطاقات رئيسية ظاهرة
// دائمًا، وخمسة أقسام قابلة للطي تُحفظ تفضيلاتها وتُستعاد عند إعادة
// فتح التطبيق. البيانات وهمية من mockDashboardService المعزول.
import { useEffect, useMemo, useState } from 'react'
import { Collapse } from 'antd'
import type { CollapseProps } from 'antd'
import {
  AppstoreOutlined,
  BarChartOutlined,
  FileTextOutlined,
  HistoryOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'

import AppEmpty from '../../components/data-display/AppEmpty'
import AppAlert from '../../components/feedback/AppAlert'
import AppSpin from '../../components/feedback/AppSpin'
import AppSelect from '../../components/forms/AppSelect'
import AppButton from '../../components/ui/AppButton'
import KpiCards from './KpiCards'
import {
  DASHBOARD_PERIODS,
  fetchDashboardData,
} from './mockDashboardService'
import type {
  DashboardData,
  DashboardPeriod,
} from './mockDashboardService'
import ActivitySection from './sections/ActivitySection'
import CustomersSection from './sections/CustomersSection'
import InvoicesSection from './sections/InvoicesSection'
import ProductsSection from './sections/ProductsSection'
import SalesSection from './sections/SalesSection'
import { useSectionPreferences } from './useSectionPreferences'
import type { DashboardSectionId } from './useSectionPreferences'
import './DashboardPage.css'

interface DashboardPageProps {
  // قابلة للحقن في الاختبارات؛ الافتراضي خدمة البيانات الوهمية
  loadData?: (period: DashboardPeriod) => Promise<DashboardData>
}

// نتيجة آخر طلب مكتمل، مرتبطة بمفتاح الطلب الذي أنتجها
interface LoadOutcome {
  key: string
  data: DashboardData | null
  hasError: boolean
  completedAt: Date | null
}

const SECTION_TITLES: Record<
  DashboardSectionId,
  { title: string; icon: ReactNode }
> = {
  sales: { title: 'تحليل المبيعات', icon: <BarChartOutlined aria-hidden /> },
  invoices: {
    title: 'الفواتير والتحصيلات',
    icon: <FileTextOutlined aria-hidden />,
  },
  customers: { title: 'العملاء', icon: <TeamOutlined aria-hidden /> },
  products: {
    title: 'المنتجات والمخزون',
    icon: <AppstoreOutlined aria-hidden />,
  },
  activity: { title: 'النشاط الأخير', icon: <HistoryOutlined aria-hidden /> },
}

function DashboardPage({ loadData = fetchDashboardData }: DashboardPageProps) {
  const [period, setPeriod] = useState<DashboardPeriod>('30d')
  // عدّاد طلبات: زيادته تعيد الجلب للفترة نفسها عند التحديث
  const [requestNonce, setRequestNonce] = useState(0)
  const [outcome, setOutcome] = useState<LoadOutcome | null>(null)
  // آخر بيانات ناجحة تبقى ظاهرة أثناء تحديث أو خطأ لاحق
  const [lastData, setLastData] = useState<DashboardData | null>(null)
  const { openSections, setOpenSections, expandAll, collapseAll } =
    useSectionPreferences()

  const requestKey = `${period}:${requestNonce}`
  const isLoading = outcome?.key !== requestKey
  const hasError = !isLoading && outcome?.hasError === true
  const data = outcome?.data ?? lastData
  const lastUpdated = outcome?.completedAt ?? null

  useEffect(() => {
    // إلغاء نتيجة الطلب عند تغيير الفترة قبل اكتماله
    let cancelled = false

    loadData(period)
      .then((loaded) => {
        if (cancelled) {
          return
        }
        setLastData(loaded)
        setOutcome({
          key: requestKey,
          data: loaded,
          hasError: false,
          completedAt: new Date(),
        })
      })
      .catch(() => {
        if (cancelled) {
          return
        }
        setOutcome({
          key: requestKey,
          data: null,
          hasError: true,
          completedAt: null,
        })
      })

    return () => {
      cancelled = true
    }
  }, [loadData, period, requestKey])

  const handlePeriodChange = (value: DashboardPeriod) => {
    setPeriod(value)
  }

  const handleRefresh = () => {
    setRequestNonce((nonce) => nonce + 1)
  }

  const sectionItems = useMemo<CollapseProps['items']>(() => {
    if (!data) {
      return []
    }
    const bodies: Record<DashboardSectionId, ReactNode> = {
      sales: (
        <SalesSection sales={data.sales} periodLabel={data.periodLabel} />
      ),
      invoices: <InvoicesSection invoices={data.invoices} />,
      customers: <CustomersSection customers={data.customers} />,
      products: <ProductsSection products={data.products} />,
      activity: <ActivitySection activity={data.activity} />,
    }

    return (Object.keys(SECTION_TITLES) as DashboardSectionId[]).map(
      (sectionId) => ({
        key: sectionId,
        label: (
          <span className="dashboard-section-title">
            {SECTION_TITLES[sectionId].icon}
            {SECTION_TITLES[sectionId].title}
          </span>
        ),
        children: bodies[sectionId],
        // إبقاء المحتوى مرسومًا لانتقال سلس وحفظ حالة الأقسام
        forceRender: true,
      }),
    )
  }, [data])

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">لوحة التحكم</h1>
          <p className="dashboard-subtitle">
            نظرة شاملة على المبيعات والفواتير والعملاء والمنتجات
            {lastUpdated &&
              ` — آخر تحديث ${lastUpdated.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' })}`}
          </p>
        </div>

        <div className="dashboard-header-actions">
          <label className="dashboard-period-label" htmlFor="dashboard-period">
            الفترة الزمنية
          </label>
          <AppSelect
            id="dashboard-period"
            className="dashboard-period"
            value={period}
            allowClear={false}
            options={DASHBOARD_PERIODS.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            onChange={(value) => handlePeriodChange(value as DashboardPeriod)}
          />
          <AppButton
            icon={<ReloadOutlined aria-hidden />}
            loading={isLoading}
            onClick={handleRefresh}
          >
            تحديث البيانات
          </AppButton>
        </div>
      </header>

      {hasError && (
        <AppAlert
          className="dashboard-error"
          type="error"
          title="تعذر تحميل بيانات لوحة التحكم"
          description="حدث خطأ أثناء جلب البيانات. حاول التحديث مرة أخرى."
          role="alert"
          action={
            <AppButton size="small" onClick={handleRefresh}>
              إعادة المحاولة
            </AppButton>
          }
        />
      )}

      {isLoading && !data && (
        <div className="dashboard-loading" role="status" aria-live="polite">
          <AppSpin size="large" />
          <p>جارٍ تحميل بيانات لوحة التحكم…</p>
        </div>
      )}

      {data && data.isEmpty && !isLoading && (
        <AppEmpty description="لا توجد بيانات لعرضها في لوحة التحكم بعد" />
      )}

      {data && !data.isEmpty && (
        <div aria-busy={isLoading}>
          <KpiCards kpis={data.kpis} />

          <div className="dashboard-sections-toolbar">
            <h2 className="dashboard-sections-heading">أقسام التحليل</h2>
            <div className="dashboard-sections-actions">
              <AppButton size="small" onClick={expandAll}>
                توسيع جميع الأقسام
              </AppButton>
              <AppButton size="small" onClick={collapseAll}>
                طي جميع الأقسام
              </AppButton>
            </div>
          </div>

          <Collapse
            className="dashboard-sections"
            items={sectionItems}
            activeKey={openSections}
            onChange={(keys) =>
              setOpenSections(
                (Array.isArray(keys) ? keys : [keys]) as DashboardSectionId[],
              )
            }
          />
        </div>
      )}

      <p className="dashboard-screen-id" aria-hidden="true">
        DASH-001
      </p>
    </div>
  )
}

export default DashboardPage
