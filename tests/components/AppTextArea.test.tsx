// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

// المكوّن المشترك
import AppTextArea from '../../src/components/forms/AppTextArea'

describe('AppTextArea', () => {
  // التأكد من ظهور حقل الملاحظات
  it('يعرض حقل النص متعدد الأسطر', () => {
    render(<AppTextArea placeholder="ملاحظات الفاتورة" />)

    expect(
      screen.getByPlaceholderText('ملاحظات الفاتورة'),
    ).toBeInTheDocument()
  })

  // التأكد من إمكانية الكتابة على أكثر من سطر
  it('يستقبل نصًا متعدد الأسطر', async () => {
    const user = userEvent.setup()

    render(<AppTextArea placeholder="ملاحظات الفاتورة" />)

    const textarea = screen.getByPlaceholderText('ملاحظات الفاتورة')
    await user.type(textarea, 'سطر أول{enter}سطر ثانٍ')

    expect(textarea).toHaveValue('سطر أول\nسطر ثانٍ')
  })

  // التأكد من احترام الحد الأقصى وعدّاد الأحرف
  it('يحترم maxLength ويعرض عدّاد الأحرف', async () => {
    const user = userEvent.setup()

    render(
      <AppTextArea
        placeholder="ملاحظات الفاتورة"
        maxLength={5}
        showCount
      />,
    )

    const textarea = screen.getByPlaceholderText('ملاحظات الفاتورة')
    await user.type(textarea, '123456789')

    expect(textarea).toHaveValue('12345')
    expect(screen.getByText('5 / 5')).toBeInTheDocument()
  })

  // التأكد من احترام حالة التعطيل
  it('يكون معطلاً عند تمرير disabled', () => {
    render(<AppTextArea placeholder="ملاحظات الفاتورة" disabled />)

    expect(screen.getByPlaceholderText('ملاحظات الفاتورة')).toBeDisabled()
  })
})
