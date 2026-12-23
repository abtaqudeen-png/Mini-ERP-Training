// نموذج تسجيل الدخول (LOGIN-001): الحقول والتحقق وحالة التحميل والخطأ
// منطق التحقق من البيانات منفصل في mockAuthService وقابل للاستبدال
import { useState } from 'react'
import { Form } from 'antd'
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router'

import AppAlert from '../../components/feedback/AppAlert'
import AppSpin from '../../components/feedback/AppSpin'
import AppInput from '../../components/forms/AppInput'
import AppButton from '../../components/ui/AppButton'
import { mockLogin } from './mockAuthService'
import { useAuth } from './useAuth'
import type { LoginCredentials, LoginResult } from './mockAuthService'

interface LoginFormProps {
  // قابلة للحقن في الاختبارات؛ الافتراضي خدمة الدخول الوهمية
  authenticate?: (credentials: LoginCredentials) => Promise<LoginResult>
}

function LoginForm({ authenticate = mockLogin }: LoginFormProps) {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  async function handleFinish(values: LoginCredentials) {
    // منع إرسال مكرر أثناء محاولة دخول جارية
    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await authenticate(values)

      if (result.success) {
        // تثبيت الجلسة في حالة التطبيق لتُفتح المسارات الداخلية،
        // ثم الانتقال إلى لوحة التحكم الحالية (الصفحة المؤقتة)
        signIn(result.username)
        navigate('/', { replace: true })
        return
      }

      setErrorMessage(
        'اسم المستخدم أو كلمة المرور غير صحيحة. تحقق من البيانات وحاول مرة أخرى.',
      )
    } catch {
      setErrorMessage('تعذر إتمام تسجيل الدخول. حاول مرة أخرى.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form<LoginCredentials>
      layout="vertical"
      requiredMark={false}
      onFinish={handleFinish}
      // إخفاء رسالة الخطأ السابقة عند تعديل البيانات
      onValuesChange={() => setErrorMessage(null)}
    >
      {errorMessage && (
        <AppAlert
          className="login-error"
          type="error"
          title={errorMessage}
          role="alert"
        />
      )}

      <Form.Item
        label="اسم المستخدم"
        name="username"
        rules={[
          {
            required: true,
            whitespace: true,
            message: 'يرجى إدخال اسم المستخدم',
          },
        ]}
      >
        <AppInput
          size="large"
          prefix={<UserOutlined aria-hidden />}
          placeholder="أدخل اسم المستخدم"
          autoComplete="username"
          autoFocus
          disabled={isSubmitting}
        />
      </Form.Item>

      <Form.Item
        label="كلمة المرور"
        name="password"
        rules={[{ required: true, message: 'يرجى إدخال كلمة المرور' }]}
      >
        <AppInput
          size="large"
          type={isPasswordVisible ? 'text' : 'password'}
          prefix={<LockOutlined aria-hidden />}
          placeholder="أدخل كلمة المرور"
          autoComplete="current-password"
          disabled={isSubmitting}
          suffix={
            <AppButton
              type="text"
              size="small"
              aria-label={
                isPasswordVisible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
              }
              icon={
                isPasswordVisible ? <EyeInvisibleOutlined /> : <EyeOutlined />
              }
              onClick={() => setIsPasswordVisible((visible) => !visible)}
            />
          }
        />
      </Form.Item>

      <AppButton
        className="login-submit"
        type="primary"
        size="large"
        htmlType="submit"
        block
        loading={isSubmitting}
        disabled={isSubmitting}
      >
        تسجيل الدخول
      </AppButton>

      {isSubmitting && (
        <div className="login-loading" role="status" aria-live="polite">
          <AppSpin size="small" />
          <span>جارٍ تسجيل الدخول…</span>
        </div>
      )}
    </Form>
  )
}

export default LoginForm
