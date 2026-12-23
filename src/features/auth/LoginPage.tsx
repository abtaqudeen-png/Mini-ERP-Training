// شاشة تسجيل الدخول LOGIN-001
// شاشة مستقلة خارج الهيكل العام (دون قائمة جانبية أو شريط علوي)،
// تُحمَّل كسولًا من المسار /login وفق معمارية المسارات المعتمدة
import { Navigate } from 'react-router'

import logo from '../../assets/logo.svg'
import AppCard from '../../components/ui/AppCard'
import LoginForm from './LoginForm'
import { useAuth } from './useAuth'
import './LoginPage.css'

function LoginPage() {
  const { isAuthenticated } = useAuth()

  // من سجّل دخوله لا يرى شاشة الدخول مرة أخرى، بل لوحة التحكم
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="login-page">
      <AppCard className="login-card">
        <div className="login-brand">
          <img
            className="login-logo"
            src={logo}
            alt="شعار نظام إدارة الفواتير"
            width={64}
            height={64}
          />
          <h1 className="login-title">نظام إدارة الفواتير</h1>
          <p className="login-subtitle">سجّل الدخول للمتابعة إلى لوحة التحكم</p>
        </div>

        <LoginForm />

        <p className="login-screen-id" aria-hidden="true">
          LOGIN-001
        </p>
      </AppCard>
    </main>
  )
}

export default LoginPage
