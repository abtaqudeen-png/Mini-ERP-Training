// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppDatePicker from '../../src/components/forms/AppDatePicker'

describe('AppDatePicker', () => {
  // التأكد من ظهور منتقي التاريخ بنصه الافتراضي
  it('يعرض منتقي التاريخ بالنص الافتراضي', () => {
    render(<AppDatePicker />)

    expect(
      screen.getByPlaceholderText('اختر التاريخ'),
    ).toBeInTheDocument()
  })

  // التأكد من استدعاء onChange عند كتابة تاريخ صحيح وتأكيده
  it('يستدعي onChange عند إدخال تاريخ', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(<AppDatePicker onChange={handleChange} />)

    const input = screen.getByPlaceholderText('اختر التاريخ')
    await user.click(input)
    await user.type(input, '2026-12-22{enter}')

    expect(handleChange).toHaveBeenCalled()
    const selected = handleChange.mock.calls.at(-1)?.[0]
    expect(selected?.format('YYYY-MM-DD')).toBe('2026-12-22')
  })

  // التأكد من احترام حالة التعطيل
  it('يكون معطلاً عند تمرير disabled', () => {
    render(<AppDatePicker disabled />)

    expect(screen.getByPlaceholderText('اختر التاريخ')).toBeDisabled()
  })
})
