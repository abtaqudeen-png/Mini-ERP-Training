// خدمة تسجيل دخول وهمية (Mock) لمرحلة تدريب الواجهات فقط
//
// هذه الخدمة معزولة عن شاشة تسجيل الدخول عمدًا: تستقبل بيانات الدخول
// وتعيد نتيجة مكتوبة الأنواع، فيسهل استبدالها لاحقًا بخدمة مصادقة حقيقية
// دون تغيير الشاشة. لا تُحفظ كلمة المرور في أي مكان، ولا توجد قاعدة
// بيانات أو خدمة خلفية في هذه المرحلة.

export interface LoginCredentials {
  username: string
  password: string
}

export type LoginResult =
  | { success: true; username: string }
  | { success: false }

// بيانات الاختبار الوهمية المعتمدة لمرحلة التدريب فقط
// تُستبدل بالكامل عند ربط خدمة المصادقة الحقيقية
const MOCK_USERNAME = 'admin'
const MOCK_PASSWORD = 'admin123'

// تأخير قصير يحاكي زمن طلب حقيقي حتى تظهر حالة التحميل في الواجهة
const DEFAULT_DELAY_MS = 700

export async function mockLogin(
  credentials: LoginCredentials,
  delayMs: number = DEFAULT_DELAY_MS,
): Promise<LoginResult> {
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }

  // اسم المستخدم يُقارن بعد حذف المسافات الطرفية، وكلمة المرور كما هي
  const username = credentials.username.trim()

  if (username === MOCK_USERNAME && credentials.password === MOCK_PASSWORD) {
    return { success: true, username }
  }

  return { success: false }
}
