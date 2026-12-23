// سياق حالة تسجيل الدخول (Auth Context)
//
// الحالة في ذاكرة التطبيق فقط: عند كل تشغيل يبدأ التطبيق غير مسجل
// الدخول فتظهر شاشة LOGIN-001 أولًا، ولا يُحفظ شيء في أي تخزين.
// عند ربط مصادقة حقيقية لاحقًا تُستبدل آلية إثبات الجلسة هنا دون
// تغيير الشاشات أو حماية المسارات.
import { createContext } from 'react'

export interface AuthContextValue {
  // اسم المستخدم المسجل حاليًا، أو null قبل تسجيل الدخول
  username: string | null
  isAuthenticated: boolean
  // تثبيت نجاح الدخول في حالة التطبيق بعد تحقق خدمة الدخول
  signIn: (username: string) => void
  // إنهاء الجلسة الحالية والعودة إلى حالة غير مسجل
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
