
// أدوات اختبار المكونات والتفاعل معها
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن الذي نريد اختباره
import AppButton from '../../src/components/ui/AppButton'

describe('AppButton', () => {
  // التأكد من ظهور نص الزر
  it('يعرض النص المرسل إليه', () => {
    render(<AppButton>حفظ</AppButton>)

    expect(
      screen.getByRole('button', { name: 'حفظ' }),
    ).toBeInTheDocument()
  })

  // التأكد من تنفيذ الحدث عند النقر
  it('ينفذ حدث النقر عند الضغط عليه', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <AppButton onClick={handleClick}>
        حفظ
      </AppButton>,
    )

    await user.click(screen.getByRole('button', { name: 'حفظ' }))

    expect(handleClick).toHaveBeenCalledOnce()
  })

  // التأكد من احترام حالة التعطيل
  it('لا يسمح بالنقر عندما يكون معطلاً', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <AppButton disabled onClick={handleClick}>
        حفظ
      </AppButton>,
    )

    const button = screen.getByRole('button', { name: 'حفظ' })

    expect(button).toBeDisabled()

    await user.click(button)

    expect(handleClick).not.toHaveBeenCalled()
  })
})
