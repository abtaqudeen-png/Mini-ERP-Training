// اختبارات نظام المسارات والهيكل العام للتطبيق
import { render, screen } from '@testing-library/react'
import { ConfigProvider } from 'antd'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { appLocale } from '../../src/app/locale'
import { appRoutes } from '../../src/app/routes'
import { appTheme } from '../../src/app/theme'

// عرض التطبيق بمساراته الحقيقية داخل ذاكرة الاختبار
function renderApp(initialPath: string) {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  })

  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <RouterProvider router={router} />
    </ConfigProvider>,
  )
}

describe('نظام المسارات والهيكل العام', () => {
  it('يعرض الهيكل العام وصفحة الأساس في المسار الرئيسي', async () => {
    renderApp('/')

    // القائمة الجانبية والشريط العلوي
    expect((await screen.findAllByText('الرئيسية')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('نظام إدارة الفواتير').length).toBeGreaterThan(0)

    // محتوى صفحة الأساس المحملة كسولًا
    expect(await screen.findByText('أساس التطبيق جاهز')).toBeInTheDocument()
  })

  it('يعرض صفحة غير موجودة للمسارات غير المعروفة', async () => {
    renderApp('/مسار-غير-موجود')

    expect(
      await screen.findByText('الصفحة المطلوبة غير موجودة'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'العودة إلى الرئيسية' }),
    ).toBeInTheDocument()
  })
})
