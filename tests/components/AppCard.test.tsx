
// أدوات اختبار المكونات
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

// المكوّن المشترك
import AppCard from '../../src/components/ui/AppCard'

describe('AppCard', () => {
  // التأكد من ظهور عنوان البطاقة
  it('يعرض عنوان البطاقة', () => {
    render(
      <AppCard title="بيانات العميل">
        محتوى البطاقة
      </AppCard>,
    )

    expect(
      screen.getByText('بيانات العميل'),
    ).toBeInTheDocument()
  })

  // التأكد من ظهور المحتوى الداخلي
  it('يعرض المحتوى الموجود داخل البطاقة', () => {
    render(
      <AppCard title="بيانات العميل">
        محتوى البطاقة
      </AppCard>,
    )

    expect(
      screen.getByText('محتوى البطاقة'),
    ).toBeInTheDocument()
  })
})
