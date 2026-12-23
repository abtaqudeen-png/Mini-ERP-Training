// حماية المسارات الداخلية: لا تُعرض أي صفحة داخلية قبل نجاح الدخول
//
// يُستخدم عنصرًا أبًا لكل المسارات الداخلية في routes.tsx؛ فعند فتح
// رابط داخلي مباشرة دون تسجيل دخول يُعاد المستخدم إلى /login، وبعد
// نجاح الدخول تُعرض الصفحات الداخلية داخل الهيكل العام كالمعتاد.
import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuth } from './useAuth'

function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
