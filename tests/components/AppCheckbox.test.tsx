// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppCheckbox from '../../src/components/forms/AppCheckbox'

describe('AppCheckbox', () => {
  // التأكد من ظهور مربع الاختيار مع نصه
  it('يعرض مربع الاختيار مع النص', () => {
    render(<AppCheckbox>شامل الضريبة</AppCheckbox>)

    expect(
      screen.getByRole('checkbox', { name: 'شامل الضريبة' }),
    ).toBeInTheDocument()
  })

  // التأكد من تبديل الحالة واستدعاء onChange عند النقر
  it('يبدّل الحالة ويستدعي onChange عند النقر', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <AppCheckbox onChange={handleChange}>شامل الضريبة</AppCheckbox>,
    )

    const checkbox = screen.getByRole('checkbox', {
      name: 'شامل الضريبة',
    })
    expect(checkbox).not.toBeChecked()

    await user.click(screen.getByText('شامل الضريبة'))

    expect(checkbox).toBeChecked()
    expect(handleChange).toHaveBeenCalledOnce()
    expect(handleChange.mock.calls[0][0].target.checked).toBe(true)
  })

  // التأكد من احترام القيمة الافتراضية المحددة
  it('يحترم defaultChecked', () => {
    render(<AppCheckbox defaultChecked>عميل مفعّل</AppCheckbox>)

    expect(
      screen.getByRole('checkbox', { name: 'عميل مفعّل' }),
    ).toBeChecked()
  })

  // التأكد من عدم التبديل عند التعطيل
  it('لا يبدّل الحالة عندما يكون معطلاً', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <AppCheckbox disabled onChange={handleChange}>
        شامل الضريبة
      </AppCheckbox>,
    )

    await user.click(screen.getByText('شامل الضريبة'))

    expect(
      screen.getByRole('checkbox', { name: 'شامل الضريبة' }),
    ).not.toBeChecked()
    expect(handleChange).not.toHaveBeenCalled()
  })
})
