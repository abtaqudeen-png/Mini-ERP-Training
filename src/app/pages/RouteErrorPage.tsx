// صفحة خطأ المسارات: تظهر عند فشل تحميل صفحة أو حدوث خطأ أثناء عرضها
import { useNavigate, useRouteError } from 'react-router'

import AppAlert from '../../components/feedback/AppAlert'
import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'

function RouteErrorPage() {
  const error = useRouteError()
  const navigate = useNavigate()

  // تسجيل تفاصيل الخطأ للمطور دون عرضها على المستخدم
  console.error('Route error:', error)

  return (
    <AppCard title="حدث خطأ">
      <AppAlert
        type="error"
        message="تعذر تحميل الصفحة"
        description="حدث خطأ غير متوقع أثناء تحميل الصفحة. حاول مرة أخرى، وإذا استمرت المشكلة أعد تشغيل التطبيق."
      />
      <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
        <AppButton type="primary" onClick={() => window.location.reload()}>
          إعادة المحاولة
        </AppButton>
        <AppButton onClick={() => navigate('/')}>العودة إلى لوحة التحكم</AppButton>
      </div>
    </AppCard>
  )
}

export default RouteErrorPage
