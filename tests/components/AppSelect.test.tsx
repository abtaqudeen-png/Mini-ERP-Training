
// أدوات الاختبار
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

// المكون الذي نختبره
import AppSelect from '../../src/components/forms/AppSelect'

describe('AppSelect', () => {
  // اختبار ظهور القائمة المنسدلة
  it('renders the select component', () => {
    render(<AppSelect placeholder="اختر العميل" />)

    expect(screen.getByText('اختر العميل')).toBeInTheDocument()
  })

  // اختبار عرض الخيارات عند فتح القائمة
  it('displays options when opened', async () => {
    render(
      <AppSelect
        placeholder="اختر العميل"
        open
        options={[
          { label: 'أحمد', value: 'ahmed' },
          { label: 'محمد', value: 'mohamed' },
        ]}
      />,
    )

    expect(await screen.findByText('أحمد')).toBeInTheDocument()
    expect(screen.getByText('محمد')).toBeInTheDocument()
  })

  // اختبار اختيار عنصر من القائمة
  it('calls onChange when an option is selected', async () => {
    const handleChange = vi.fn()

    render(
      <AppSelect
        placeholder="اختر العميل"
        open
        options={[
          { label: 'أحمد', value: 'ahmed' },
          { label: 'محمد', value: 'mohamed' },
        ]}
        onChange={handleChange}
      />,
    )

    const option = await screen.findByText('أحمد')
    fireEvent.click(option)

    expect(handleChange).toHaveBeenCalledWith('ahmed', expect.any(Object))
  })

  // اختبار تعطيل القائمة المنسدلة
  it('can be disabled', () => {
    const { container } = render(
      <AppSelect
        placeholder="اختر العميل"
        disabled
      />,
    )

    expect(screen.getByText('اختر العميل')).toBeInTheDocument()
    expect(container.querySelector('.ant-select-disabled')).toBeInTheDocument()
  })
})
