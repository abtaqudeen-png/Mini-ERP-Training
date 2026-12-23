// اختبارات شاشة تسجيل الدخول LOGIN-001
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import AuthProvider from '../../../src/features/auth/AuthProvider'
import LoginForm from '../../../src/features/auth/LoginForm'
import LoginPage from '../../../src/features/auth/LoginPage'
import type { LoginResult } from '../../../src/features/auth/mockAuthService'

// عرض الشاشة داخل مسارات ذاكرة، مع صفحة لوحة تحكم وهمية في المسار الرئيسي
function renderLogin(
  authenticate?: (credentials: {
    username: string
    password: string
  }) => Promise<LoginResult>,
) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                authenticate ? (
                  <LoginForm authenticate={authenticate} />
                ) : (
                  <LoginPage />
                )
              }
            />
            <Route path="/" element={<div>لوحة التحكم</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ConfigProvider>,
  )
}

describe('شاشة تسجيل الدخول LOGIN-001', () => {
  it('تعرض الشعار واسم النظام والحقول وزر الدخول', () => {
    renderLogin()

    expect(
      screen.getByAltText('شعار نظام إدارة الفواتير'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'نظام إدارة الفواتير' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('اسم المستخدم')).toBeInTheDocument()
    expect(screen.getByLabelText('كلمة المرور')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'تسجيل الدخول' }),
    ).toBeInTheDocument()
  })

  it('تعرض رسائل تحقق عند ترك الحقول فارغة دون محاولة دخول', async () => {
    const user = userEvent.setup()
    const authenticate = vi.fn(async (): Promise<LoginResult> => ({
      success: true,
      username: 'admin',
    }))
    renderLogin(authenticate)

    await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))

    expect(
      await screen.findByText('يرجى إدخال اسم المستخدم'),
    ).toBeInTheDocument()
    expect(screen.getByText('يرجى إدخال كلمة المرور')).toBeInTheDocument()
    expect(authenticate).not.toHaveBeenCalled()
  })

  it('تُظهر كلمة المرور وتخفيها بزر الإظهار والإخفاء', async () => {
    const user = userEvent.setup()
    renderLogin()

    const passwordInput = screen.getByLabelText('كلمة المرور')
    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.click(
      screen.getByRole('button', { name: 'إظهار كلمة المرور' }),
    )
    expect(passwordInput).toHaveAttribute('type', 'text')

    await user.click(
      screen.getByRole('button', { name: 'إخفاء كلمة المرور' }),
    )
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('تنتقل إلى لوحة التحكم بعد نجاح تسجيل الدخول الوهمي', async () => {
    const user = userEvent.setup()
    const authenticate = vi.fn(async (): Promise<LoginResult> => ({
      success: true,
      username: 'admin',
    }))
    renderLogin(authenticate)

    await user.type(screen.getByLabelText('اسم المستخدم'), 'admin')
    await user.type(screen.getByLabelText('كلمة المرور'), 'admin123')
    await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))

    expect(await screen.findByText('لوحة التحكم')).toBeInTheDocument()
    expect(authenticate).toHaveBeenCalledWith({
      username: 'admin',
      password: 'admin123',
    })
  })

  it('تعرض رسالة واضحة عند فشل تسجيل الدخول الوهمي وتبقى في الشاشة', async () => {
    const user = userEvent.setup()
    const authenticate = vi.fn(async (): Promise<LoginResult> => ({
      success: false,
    }))
    renderLogin(authenticate)

    await user.type(screen.getByLabelText('اسم المستخدم'), 'admin')
    await user.type(screen.getByLabelText('كلمة المرور'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'اسم المستخدم أو كلمة المرور غير صحيحة',
    )
    expect(screen.queryByText('لوحة التحكم')).not.toBeInTheDocument()
  })

  it('تعرض مؤشر التحميل أثناء محاولة الدخول ثم تنتقل عند النجاح', async () => {
    const user = userEvent.setup()
    let resolveLogin: (result: LoginResult) => void = () => {}
    const authenticate = vi.fn(
      () =>
        new Promise<LoginResult>((resolve) => {
          resolveLogin = resolve
        }),
    )
    renderLogin(authenticate)

    await user.type(screen.getByLabelText('اسم المستخدم'), 'admin')
    await user.type(screen.getByLabelText('كلمة المرور'), 'admin123')
    await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))

    // مؤشر التحميل ظاهر وزر الدخول معطّل أثناء المحاولة
    expect(await screen.findByRole('status')).toHaveTextContent(
      'جارٍ تسجيل الدخول…',
    )
    expect(screen.getByRole('button', { name: /تسجيل الدخول/ })).toBeDisabled()

    resolveLogin({ success: true, username: 'admin' })

    expect(await screen.findByText('لوحة التحكم')).toBeInTheDocument()
  })
})
