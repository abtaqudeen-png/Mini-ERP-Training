// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppModal from '../../src/components/feedback/AppModal'

describe('AppModal', () => {
  // التأكد من عرض العنوان والمحتوى والأزرار العربية عند الفتح
  it('يعرض العنوان والمحتوى والأزرار العربية', () => {
    render(
      <AppModal open title="تأكيد الحذف">
        هل تريد حذف هذه الفاتورة؟
      </AppModal>,
    )

    expect(screen.getByText('تأكيد الحذف')).toBeInTheDocument()
    expect(
      screen.getByText('هل تريد حذف هذه الفاتورة؟'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'تأكيد' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'إلغاء' }),
    ).toBeInTheDocument()
  })

  // التأكد من عدم ظهور المحتوى عندما تكون مغلقة
  it('لا يعرض المحتوى عندما تكون مغلقة', () => {
    render(
      <AppModal open={false} title="تأكيد الحذف">
        هل تريد حذف هذه الفاتورة؟
      </AppModal>,
    )

    expect(
      screen.queryByText('هل تريد حذف هذه الفاتورة؟'),
    ).not.toBeInTheDocument()
  })

  // التأكد من استدعاء onOk عند النقر على التأكيد
  it('يستدعي onOk عند النقر على زر التأكيد', async () => {
    const user = userEvent.setup()
    const handleOk = vi.fn()

    render(
      <AppModal open title="تأكيد الحذف" onOk={handleOk}>
        هل تريد حذف هذه الفاتورة؟
      </AppModal>,
    )

    await user.click(screen.getByRole('button', { name: 'تأكيد' }))

    expect(handleOk).toHaveBeenCalledOnce()
  })

  // التأكد من استدعاء onCancel عند النقر على الإلغاء
  it('يستدعي onCancel عند النقر على زر الإلغاء', async () => {
    const user = userEvent.setup()
    const handleCancel = vi.fn()

    render(
      <AppModal open title="تأكيد الحذف" onCancel={handleCancel}>
        هل تريد حذف هذه الفاتورة؟
      </AppModal>,
    )

    await user.click(screen.getByRole('button', { name: 'إلغاء' }))

    expect(handleCancel).toHaveBeenCalledOnce()
  })
})
