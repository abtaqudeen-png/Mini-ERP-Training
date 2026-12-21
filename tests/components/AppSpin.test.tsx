// أدوات الاختبار
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

// المكوّن المشترك
import AppSpin from '../../src/components/feedback/AppSpin'

describe('AppSpin', () => {
  // التأكد من ظهور مؤشر التحميل
  it('يعرض مؤشر التحميل', () => {
    const { container } = render(<AppSpin />)

    expect(container.querySelector('.ant-spin-spinning')).toBeInTheDocument()
  })

  // التأكد من عرض وصف التحميل مع المحتوى المغلّف
  it('يعرض وصف التحميل والمحتوى المغلّف', () => {
    render(
      <AppSpin description="جارٍ تحميل الفواتير">
        <div>قائمة الفواتير</div>
      </AppSpin>,
    )

    expect(screen.getByText('جارٍ تحميل الفواتير')).toBeInTheDocument()
    expect(screen.getByText('قائمة الفواتير')).toBeInTheDocument()
  })

  // التأكد من اختفاء المؤشر عند إيقاف التحميل
  it('لا يعرض المؤشر عندما يكون spinning متوقفًا', () => {
    const { container } = render(
      <AppSpin spinning={false}>
        <div>قائمة الفواتير</div>
      </AppSpin>,
    )

    expect(
      container.querySelector('.ant-spin-spinning'),
    ).not.toBeInTheDocument()
    expect(screen.getByText('قائمة الفواتير')).toBeInTheDocument()
  })
})
