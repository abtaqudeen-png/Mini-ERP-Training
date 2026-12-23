// مزوّد حالة تسجيل الدخول: يغلّف التطبيق كاملًا من App.tsx
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'

interface AuthProviderProps {
  children: ReactNode
  // قيمة ابتدائية اختيارية، تُستخدم في الاختبارات لتمثيل جلسة قائمة
  initialUsername?: string | null
}

function AuthProvider({ children, initialUsername = null }: AuthProviderProps) {
  const [username, setUsername] = useState<string | null>(initialUsername)

  const value = useMemo<AuthContextValue>(
    () => ({
      username,
      isAuthenticated: username !== null,
      signIn: (nextUsername: string) => setUsername(nextUsername),
      signOut: () => setUsername(null),
    }),
    [username],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
