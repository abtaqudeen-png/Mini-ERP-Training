// اختبارات نظام المسارات والهيكل العام وحماية المسارات الداخلية
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { appLocale } from '../../src/app/locale'
import { appRoutes } from '../../src/app/routes'
import { appTheme } from '../../src/app/theme'
import AuthProvider from '../../src/features/auth/AuthProvider'

// عرض التطبيق بمساراته الحقيقية داخل ذاكرة الاختبار،
// بحالة دخول جديدة في كل اختبار كما عند تشغيل التطبيق
function renderApp(initialPath: string) {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  })

  const view = render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ConfigProvider>,
  )

  return { router, ...view }
}

// تسجيل الدخول ببيانات الاختبار الوهمية المعتمدة من الشاشة الظاهرة
async function loginWithMockCredentials() {
  const user = userEvent.setup()

  await user.type(await screen.findByLabelText('اسم المستخدم'), 'admin')
  await user.type(screen.getByLabelText('كلمة المرور'), 'admin123')
  await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))
}

describe('نظام المسارات والهيكل العام', () => {
  it('يعرض شاشة تسجيل الدخول أولًا عند تشغيل التطبيق من المسار الرئيسي', async () => {
    renderApp('/')

    // شاشة الدخول هي أول ما يظهر، دون هيكل أو صفحة داخلية
    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'المؤشرات الرئيسية' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('لوحة التحكم')).not.toBeInTheDocument()
  })

  it('يعيد فتح رابط داخلي مباشرة دون دخول إلى شاشة تسجيل الدخول', async () => {
    renderApp('/مسار-داخلي')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(
      screen.queryByText('الصفحة المطلوبة غير موجودة'),
    ).not.toBeInTheDocument()
  })

  it('يعرض شاشة تسجيل الدخول LOGIN-001 خارج الهيكل وينتقل بعد النجاح إلى لوحة التحكم DASH-001', async () => {
    renderApp('/login')

    // شاشة الدخول المحملة كسولًا، دون قائمة جانبية
    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.queryByText('لوحة التحكم')).not.toBeInTheDocument()

    await loginWithMockCredentials()

    // الوصول إلى لوحة التحكم داخل الهيكل العام
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(screen.getAllByText('لوحة التحكم').length).toBeGreaterThan(0)
    expect(screen.getAllByText('نظام إدارة الفواتير').length).toBeGreaterThan(0)
  })

  it('يبقي المسارات الداخلية مفتوحة بعد الدخول ويعرض غير موجودة للمسارات غير المعروفة', async () => {
    const { router } = renderApp('/')

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    // تنقل داخلي بعد الدخول دون إعادة إلى شاشة الدخول
    await act(async () => {
      await router.navigate('/مسار-غير-موجود')
    })

    expect(
      await screen.findByText('الصفحة المطلوبة غير موجودة'),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('اسم المستخدم')).not.toBeInTheDocument()

    // التنقل من صفحة غير موجودة إلى لوحة التحكم الموجودة
    const user = userEvent.setup()
    await user.click(
      screen.getByRole('button', { name: 'العودة إلى لوحة التحكم' }),
    )
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
  })

  it('يحمي مسار العملاء قبل الدخول ويفتحه من التنقل بعد الدخول', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/customers')

    // دون دخول: إعادة إلى شاشة تسجيل الدخول
    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.queryByText('إدارة العملاء')).not.toBeInTheDocument()

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    // التنقل إلى العملاء من القائمة الجانبية
    await user.click(screen.getByRole('menuitem', { name: /العملاء/ }))
    expect(
      await screen.findByRole(
        'heading',
        { name: 'إدارة العملاء' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/customers')
    expect(
      await screen.findByLabelText('البحث عن عميل', undefined, {
        timeout: 5000,
      }),
    ).toBeInTheDocument()
  })

  it('يحمي مسار المنتجات قبل الدخول ويفتحه من التنقل بعد الدخول', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/products')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.queryByText('إدارة المنتجات')).not.toBeInTheDocument()

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: /المنتجات/ }))
    expect(
      await screen.findByRole(
        'heading',
        { name: 'إدارة المنتجات' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/products')
    expect(
      await screen.findByLabelText('البحث عن منتج', undefined, {
        timeout: 5000,
      }),
    ).toBeInTheDocument()
  })

  it('يحمي مسار فاتورة المبيعات قبل الدخول ويفتحه من التنقل بعد الدخول', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/sales-invoice')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'فاتورة مبيعات' }),
    ).not.toBeInTheDocument()

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: /فاتورة مبيعات/ }))
    expect(
      await screen.findByRole(
        'heading',
        { name: 'فاتورة مبيعات' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sales-invoice')
  })

  it('ينقل المسجل دخوله من /login إلى لوحة التحكم DASH-001', async () => {
    const { router } = renderApp('/login')

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    await act(async () => {
      await router.navigate('/login')
    })

    // لا تظهر شاشة الدخول مرة أخرى بعد نجاح الدخول
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('اسم المستخدم')).not.toBeInTheDocument()
  })

  it('يحمي قائمة الفواتير والإعدادات قبل الدخول ويفتحهما من التنقل بعده', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/invoices')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'قائمة الفواتير' }),
    ).not.toBeInTheDocument()

    await loginWithMockCredentials()
    expect(
      await screen.findByRole(
        'region',
        { name: 'المؤشرات الرئيسية' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    // شارة البيانات التجريبية ظاهرة في الهيكل
    expect(screen.getByText('بيانات تجريبية')).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: /قائمة الفواتير/ }))
    expect(
      await screen.findByRole(
        'heading',
        { name: 'قائمة الفواتير' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/invoices')

    await user.click(screen.getByRole('menuitem', { name: /الإعدادات/ }))
    expect(
      await screen.findByRole(
        'heading',
        { name: 'إعدادات النظام' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/settings')
  })
})
