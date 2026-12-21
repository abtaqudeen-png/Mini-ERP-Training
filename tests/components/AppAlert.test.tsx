// أدوات الاختبار ومحاكاة إدخال المستخدم
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// المكوّن المشترك
import AppAlert from '../../src/components/feedback/AppAlert'

describe('AppAlert', () => {
  // التأكد من عرض رسالة التنبيه ووصفه
  it('يعرض الرسالة والوصف', () => {
    render(
      <AppAlert
        type="success"
        message="تم حفظ الفاتورة"
        description="حُفظت الفاتورة بنجاح في النظام"
      />,
    )

    expect(screen.getByText('تم حفظ الفاتورة')).toBeInTheDocument()
    expect(
      screen.getByText('حُفظت الفاتورة بنجاح في النظام'),
    ).toBeInTheDocument()
  })

  // التأكد من تمرير نوع التنبيه إلى Ant Design
  it('يمرر نوع التنبيه إلى مكون Ant Design', () => {
    const { container } = render(
      <AppAlert type="error" message="تعذر حفظ الفاتورة" />,
    )

    expect(container.querySelector('.ant-alert-error')).toBeInTheDocument()
  })

  // التأكد من إظهار الأيقونة افتراضيًا
  it('يظهر أيقونة التنبيه افتراضيًا', () => {
    const { container } = render(
      <AppAlert type="warning" message="تنبيه" />,
    )

    expect(container.querySelector('.ant-alert-icon')).toBeInTheDocument()
  })

  // التأكد من استدعاء onClose عند إغلاق تنبيه قابل للإغلاق
  it('يستدعي onClose عند النقر على زر الإغلاق', async () => {
    const user = userEvent.setup()
    const handleClose = vi.fn()

    render(
      <AppAlert
        type="info"
        message="معلومة"
        closable
        onClose={handleClose}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /close/i }),
    )

    expect(handleClose).toHaveBeenCalledOnce()
  })
})
