// خطاف الوصول إلى حالة تسجيل الدخول
import { useContext } from 'react'

import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth يجب أن يُستخدم داخل AuthProvider')
  }

  return context
}
