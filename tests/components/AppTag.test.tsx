// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppTag from '../../src/components/data-display/AppTag'

describe('AppTag', () => {
  // التأكد من عرض نص الحالة
  it('يعرض نص الوسم', () => {
    render(<AppTag color="success">مدفوعة</AppTag>)

    expect(screen.getByText('مدفوعة')).toBeInTheDocument()
  })

  // التأكد من تمرير اللون إلى Ant Design
  it('يمرر اللون إلى مكون Ant Design', () => {
    const { container } = render(<AppTag color="error">ملغاة</AppTag>)

    expect(container.querySelector('.ant-tag-error')).toBeInTheDocument()
  })

  // التأكد من استدعاء onClose عند إغلاق وسم قابل للإغلاق
  it('يستدعي onClose عند النقر على زر الإغلاق', async () => {
    const user = userEvent.setup()
    const handleClose = vi.fn()

    const { container } = render(
      <AppTag closable onClose={handleClose}>
        معلقة
      </AppTag>,
    )

    const closeIcon = container.querySelector('.ant-tag-close-icon')
    expect(closeIcon).toBeInTheDocument()

    await user.click(closeIcon as Element)

    expect(handleClose).toHaveBeenCalledOnce()
  })
})
