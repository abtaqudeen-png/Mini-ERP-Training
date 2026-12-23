// اختبارات خدمة تسجيل الدخول الوهمية
import { describe, expect, it } from 'vitest'

import { mockLogin } from '../../../src/features/auth/mockAuthService'

describe('خدمة تسجيل الدخول الوهمية', () => {
  it('تنجح ببيانات الاختبار المعتمدة', async () => {
    await expect(
      mockLogin({ username: 'admin', password: 'admin123' }, 0),
    ).resolves.toEqual({ success: true, username: 'admin' })
  })

  it('تتجاهل المسافات الطرفية في اسم المستخدم', async () => {
    await expect(
      mockLogin({ username: '  admin  ', password: 'admin123' }, 0),
    ).resolves.toEqual({ success: true, username: 'admin' })
  })

  it('تفشل بكلمة مرور غير صحيحة', async () => {
    await expect(
      mockLogin({ username: 'admin', password: 'wrong-password' }, 0),
    ).resolves.toEqual({ success: false })
  })

  it('تفشل باسم مستخدم غير معروف', async () => {
    await expect(
      mockLogin({ username: 'unknown', password: 'admin123' }, 0),
    ).resolves.toEqual({ success: false })
  })
})
