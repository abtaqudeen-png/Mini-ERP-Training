// اختبارات حماية المسارات الداخلية قبل تسجيل الدخول
import { render, screen } from '@testing-library/react'
import { ConfigProvider } from 'antd'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import AuthProvider from '../../../src/features/auth/AuthProvider'
import LoginPage from '../../../src/features/auth/LoginPage'
import ProtectedRoute from '../../../src/features/auth/ProtectedRoute'

// عرض مسار داخلي محمي ومسار دخول، بجلسة قائمة أو دونها
function renderProtected(initialUsername: string | null, initialPath: string) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <AuthProvider initialUsername={initialUsername}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<div>لوحة التحكم</div>} />
              <Route path="/customers" element={<div>العملاء</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ConfigProvider>,
  )
}

describe('حماية المسارات الداخلية', () => {
  it('تعيد المستخدم إلى شاشة الدخول عند فتح المسار الرئيسي دون دخول', async () => {
    renderProtected(null, '/')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.queryByText('لوحة التحكم')).not.toBeInTheDocument()
  })

  it('تعيد المستخدم إلى شاشة الدخول عند فتح رابط داخلي مباشرة دون دخول', async () => {
    renderProtected(null, '/customers')

    expect(await screen.findByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.queryByText('العملاء')).not.toBeInTheDocument()
  })

  it('تسمح بالوصول إلى الصفحات الداخلية بعد تسجيل الدخول', () => {
    renderProtected('admin', '/customers')

    expect(screen.getByText('العملاء')).toBeInTheDocument()
    expect(screen.queryByLabelText('اسم المستخدم')).not.toBeInTheDocument()
  })

  it('تنقل المسجل دخوله من شاشة الدخول إلى لوحة التحكم', async () => {
    renderProtected('admin', '/login')

    expect(await screen.findByText('لوحة التحكم')).toBeInTheDocument()
    expect(screen.queryByLabelText('اسم المستخدم')).not.toBeInTheDocument()
  })
})
