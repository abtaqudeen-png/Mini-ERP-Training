// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppRadio from '../../src/components/forms/AppRadio'

describe('AppRadio', () => {
  // التأكد من عرض خيارات المجموعة
  it('يعرض خيارات المجموعة', () => {
    render(
      <AppRadio.Group
        options={[
          { label: 'نقدًا', value: 'cash' },
          { label: 'تحويل بنكي', value: 'transfer' },
        ]}
      />,
    )

    expect(screen.getByRole('radio', { name: 'نقدًا' })).toBeInTheDocument()
    expect(
      screen.getByRole('radio', { name: 'تحويل بنكي' }),
    ).toBeInTheDocument()
  })

  // التأكد من اختيار قيمة واحدة واستدعاء onChange
  it('يختار قيمة واحدة ويستدعي onChange', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <AppRadio.Group
        defaultValue="cash"
        onChange={handleChange}
        options={[
          { label: 'نقدًا', value: 'cash' },
          { label: 'تحويل بنكي', value: 'transfer' },
        ]}
      />,
    )

    expect(screen.getByRole('radio', { name: 'نقدًا' })).toBeChecked()

    await user.click(screen.getByText('تحويل بنكي'))

    expect(
      screen.getByRole('radio', { name: 'تحويل بنكي' }),
    ).toBeChecked()
    expect(screen.getByRole('radio', { name: 'نقدًا' })).not.toBeChecked()
    expect(handleChange).toHaveBeenCalledOnce()
    expect(handleChange.mock.calls[0][0].target.value).toBe('transfer')
  })

  // التأكد من عمل عناصر AppRadio داخل المجموعة
  it('يعمل بعناصر AppRadio داخل المجموعة', async () => {
    const user = userEvent.setup()

    render(
      <AppRadio.Group>
        <AppRadio value="retail">تجزئة</AppRadio>
        <AppRadio value="wholesale">جملة</AppRadio>
      </AppRadio.Group>,
    )

    await user.click(screen.getByText('جملة'))

    expect(screen.getByRole('radio', { name: 'جملة' })).toBeChecked()
  })

  // التأكد من عدم الاختيار عند تعطيل المجموعة
  it('لا يغيّر الاختيار عندما تكون المجموعة معطلة', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <AppRadio.Group
        disabled
        defaultValue="cash"
        onChange={handleChange}
        options={[
          { label: 'نقدًا', value: 'cash' },
          { label: 'تحويل بنكي', value: 'transfer' },
        ]}
      />,
    )

    await user.click(screen.getByText('تحويل بنكي'))

    expect(screen.getByRole('radio', { name: 'نقدًا' })).toBeChecked()
    expect(handleChange).not.toHaveBeenCalled()
  })
})
