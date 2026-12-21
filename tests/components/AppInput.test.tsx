
// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

// المكوّن المشترك
import AppInput from '../../src/components/forms/AppInput'

describe('AppInput', () => {
  // التأكد من ظهور حقل الإدخال
  it('يعرض حقل الإدخال', () => {
    render(<AppInput placeholder="اسم العميل" />)

    expect(
      screen.getByPlaceholderText('اسم العميل'),
    ).toBeInTheDocument()
  })

  // التأكد من إمكانية الكتابة داخل الحقل
  it('يستقبل النص الذي يدخله المستخدم', async () => {
    const user = userEvent.setup()

    render(<AppInput placeholder="اسم العميل" />)

    const input = screen.getByPlaceholderText('اسم العميل')

    await user.type(input, 'أحمد محمد')

    expect(input).toHaveValue('أحمد محمد')
  })
})
