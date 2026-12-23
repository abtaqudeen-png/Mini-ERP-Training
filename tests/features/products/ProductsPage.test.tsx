// اختبارات شاشة إدارة المنتجات PRODUCTS-001
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { describe, expect, it, vi } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import ProductsPage from '../../../src/features/products/ProductsPage'
import { createMockProductsService } from '../../../src/features/products/mockProductsService'
import type {
  Product,
  ProductsService,
} from '../../../src/features/products/mockProductsService'

function seedProduct(index: number, overrides: Partial<Product> = {}): Product {
  const createdAt = new Date(2026, 0, index + 1)
  return {
    id: `product-${index + 1}`,
    code: `SKU-${String(index + 1).padStart(3, '0')}`,
    name: `منتج رقم ${index + 1}`,
    category: index % 2 === 0 ? 'أجهزة إلكترونية' : 'قرطاسية ومستلزمات مكتبية',
    salePrice: 100 + index * 50,
    purchaseCost: 70 + index * 30,
    quantity: 20 + index,
    status: 'active',
    createdAt,
    updatedAt: createdAt,
    ...overrides,
  }
}

function renderProducts(service: ProductsService) {
  return render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <ProductsPage service={service} />
    </ConfigProvider>,
  )
}

function renderWithSeed(count = 10) {
  const seed = Array.from({ length: count }, (_, index) =>
    seedProduct(index, {
      name:
        index === 0
          ? 'ورق طباعة A4'
          : index === 1
            ? 'شاشة حاسوب'
            : `منتج رقم ${index + 1}`,
      category:
        index === 0
          ? 'قرطاسية ومستلزمات مكتبية'
          : index === 1
            ? 'أجهزة إلكترونية'
            : undefined,
      quantity: index === 2 ? 0 : index === 3 ? 4 : 20 + index,
      status: index === 4 ? 'inactive' : 'active',
    }),
  )
  return renderProducts(createMockProductsService(seed, 0))
}

async function selectOption(
  user: ReturnType<typeof userEvent.setup>,
  selectId: string,
  optionText: string,
) {
  const select = document.getElementById(selectId)
  expect(select).not.toBeNull()
  await user.click(select as HTMLElement)
  const option = (await screen.findAllByText(optionText)).find((element) =>
    element.closest('.ant-select-item-option'),
  )
  expect(option).toBeDefined()
  await user.click(option as HTMLElement)
}

describe('شاشة إدارة المنتجات PRODUCTS-001', () => {
  it('تعرض حالة التحميل أثناء جلب المنتجات', () => {
    const service: ProductsService = {
      listProducts: () => new Promise<Product[]>(() => {}),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
      adjustProductQuantity: vi.fn(),
    }
    renderProducts(service)

    expect(screen.getByRole('status')).toHaveTextContent(
      'جارٍ تحميل قائمة المنتجات…',
    )
  })

  it('تعرض القائمة وتبحث بالاسم والرمز وتفلتر بالتصنيف والحالة', async () => {
    const user = userEvent.setup()
    renderWithSeed()

    expect(
      await screen.findByText('إجمالي المنتجات 10 منتجًا'),
    ).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /الرمز/ })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /التكلفة/ })).toBeInTheDocument()

    // البحث بالاسم
    await user.type(screen.getByLabelText('البحث عن منتج'), 'شاشة')
    expect(await screen.findByText('شاشة حاسوب')).toBeInTheDocument()
    expect(screen.queryByText('ورق طباعة A4')).not.toBeInTheDocument()

    // البحث بالرمز
    await user.clear(screen.getByLabelText('البحث عن منتج'))
    await user.type(screen.getByLabelText('البحث عن منتج'), 'SKU-001')
    expect(await screen.findByText('ورق طباعة A4')).toBeInTheDocument()
    expect(screen.queryByText('شاشة حاسوب')).not.toBeInTheDocument()

    // الفلترة بالتصنيف
    await user.click(
      screen.getByRole('button', { name: 'مسح البحث والفلترة' }),
    )
    await selectOption(user, 'products-category-filter', 'أجهزة إلكترونية')
    expect(await screen.findByText('شاشة حاسوب')).toBeInTheDocument()
    expect(screen.queryByText('ورق طباعة A4')).not.toBeInTheDocument()

    // الفلترة بحالة نافد
    await user.click(
      screen.getByRole('button', { name: 'مسح البحث والفلترة' }),
    )
    await selectOption(user, 'products-status-filter', 'نافد')
    expect(await screen.findByText('منتج رقم 3')).toBeInTheDocument()
    expect(screen.queryByText('شاشة حاسوب')).not.toBeInTheDocument()
  }, 20000)

  it('تفرز حسب سعر البيع وترقم الصفحات', async () => {
    const user = userEvent.setup()
    renderWithSeed(10)
    await screen.findByText('إجمالي المنتجات 10 منتجًا')

    // الترقيم: 8 في الصفحة الأولى والباقي في الثانية
    expect(screen.getAllByRole('row')).toHaveLength(9)
    await user.click(screen.getByRole('button', { name: 'الصفحة التالية' }))
    expect(screen.getAllByRole('row')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'الصفحة السابقة' }))

    // الفرز التصاعدي بسعر البيع: الأرخص أولًا (ورق الطباعة 100)
    await user.click(screen.getByRole('columnheader', { name: /سعر البيع/ }))
    let rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('ورق طباعة A4')

    // الفرز التنازلي: الأغلى أولًا (منتج رقم 10 بسعر 550)
    await user.click(screen.getByRole('columnheader', { name: /سعر البيع/ }))
    rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('منتج رقم 10')
  })

  it('تعرض تفاصيل المنتج كاملة مع هامش الربح وقيمة المخزون', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('ورق طباعة A4')

    await user.click(
      screen.getByRole('button', { name: 'عرض تفاصيل ورق طباعة A4' }),
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('SKU-001')).toBeInTheDocument()
    expect(
      within(dialog).getByText('قرطاسية ومستلزمات مكتبية'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('هامش الربح للوحدة')).toBeInTheDocument()
    expect(
      within(dialog).getByText('قيمة المخزون بالتكلفة'),
    ).toBeInTheDocument()
  })

  it('تضيف منتجًا جديدًا ببيانات صحيحة وتظهره في القائمة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('ورق طباعة A4')

    await user.click(screen.getByRole('button', { name: /إضافة منتج جديد/ }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('رمز المنتج'), 'SKU-900')
    await user.type(
      within(dialog).getByLabelText('اسم المنتج'),
      'منتج اختبار حديث',
    )
    await user.click(within(dialog).getByLabelText('التصنيف'))
    const categoryOption = (
      await screen.findAllByText('أجهزة إلكترونية')
    ).find((element) => element.closest('.ant-select-item-option'))
    await user.click(categoryOption as HTMLElement)
    await user.type(
      within(dialog).getByLabelText('سعر البيع (ر.س.)'),
      '250',
    )
    await user.type(
      within(dialog).getByLabelText('تكلفة الشراء (ر.س.)'),
      '180',
    )
    const quantityInput = within(dialog).getByLabelText('الكمية المتاحة')
    await user.clear(quantityInput)
    await user.type(quantityInput, '15')
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة المنتج' }),
    )

    expect(
      await screen.findByText(/تمت إضافة المنتج «منتج اختبار حديث»/),
    ).toBeInTheDocument()
    expect(screen.getByText('منتج اختبار حديث')).toBeInTheDocument()
    expect(screen.getByText('SKU-900')).toBeInTheDocument()
  })

  it('تعرض رسائل تحقق للحقول الفارغة والأسعار غير الصحيحة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('ورق طباعة A4')

    await user.click(screen.getByRole('button', { name: /إضافة منتج جديد/ }))
    const dialog = await screen.findByRole('dialog')

    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة المنتج' }),
    )
    expect(
      await within(dialog).findByText('أدخل رمز المنتج.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('أدخل اسم المنتج.')).toBeInTheDocument()
    expect(within(dialog).getByText('اختر تصنيف المنتج.')).toBeInTheDocument()
    expect(within(dialog).getByText('أدخل سعر البيع.')).toBeInTheDocument()
    expect(within(dialog).getByText('أدخل تكلفة الشراء.')).toBeInTheDocument()

    // سعر بيع صفر مرفوض
    await user.type(within(dialog).getByLabelText('رمز المنتج'), 'SKU-901')
    await user.type(within(dialog).getByLabelText('اسم المنتج'), 'منتج')
    await user.click(within(dialog).getByLabelText('التصنيف'))
    const categoryOption = (
      await screen.findAllByText('أخرى')
    ).find((element) => element.closest('.ant-select-item-option'))
    await user.click(categoryOption as HTMLElement)
    await user.type(within(dialog).getByLabelText('سعر البيع (ر.س.)'), '0')
    await user.type(
      within(dialog).getByLabelText('تكلفة الشراء (ر.س.)'),
      '10',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة المنتج' }),
    )

    expect(
      await within(dialog).findByText('سعر البيع يجب أن يكون أكبر من صفر.'),
    ).toBeInTheDocument()
  })

  it('ترفض إضافة منتج برمز مكرر وتبقي النموذج مفتوحًا', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('ورق طباعة A4')

    await user.click(screen.getByRole('button', { name: /إضافة منتج جديد/ }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('رمز المنتج'), 'sku-001')
    await user.type(within(dialog).getByLabelText('اسم المنتج'), 'منتج مكرر')
    await user.click(within(dialog).getByLabelText('التصنيف'))
    const categoryOption = (
      await screen.findAllByText('أخرى')
    ).find((element) => element.closest('.ant-select-item-option'))
    await user.click(categoryOption as HTMLElement)
    await user.type(
      within(dialog).getByLabelText('سعر البيع (ر.س.)'),
      '100',
    )
    await user.type(
      within(dialog).getByLabelText('تكلفة الشراء (ر.س.)'),
      '70',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'إضافة المنتج' }),
    )

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'رمز المنتج مستخدم لمنتج آخر',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('تعدل بيانات منتج موجود وتحدث القائمة', async () => {
    const user = userEvent.setup()
    renderWithSeed(3)
    await screen.findByText('شاشة حاسوب')

    await user.click(screen.getByRole('button', { name: 'تعديل شاشة حاسوب' }))
    const dialog = await screen.findByRole('dialog')
    const nameInput = within(dialog).getByLabelText('اسم المنتج')
    expect(nameInput).toHaveValue('شاشة حاسوب')

    await user.clear(nameInput)
    await user.type(nameInput, 'شاشة حاسوب 27 بوصة')
    await user.click(
      within(dialog).getByRole('button', { name: 'حفظ التعديلات' }),
    )

    expect(
      await screen.findByText(/تم حفظ تعديلات المنتج «شاشة حاسوب 27 بوصة»/),
    ).toBeInTheDocument()
    expect(screen.getByText('شاشة حاسوب 27 بوصة')).toBeInTheDocument()
  })

  it('تعرض حالة الفراغ وحالة لا نتائج', async () => {
    const user = userEvent.setup()
    const empty = renderProducts(createMockProductsService([], 0))

    expect(await screen.findByText('لا توجد منتجات بعد')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /إضافة أول منتج/ }),
    ).toBeInTheDocument()
    empty.unmount()

    renderWithSeed(3)
    await screen.findByText('ورق طباعة A4')
    await user.type(screen.getByLabelText('البحث عن منتج'), 'منتج غير موجود')
    expect(
      await screen.findByText('لا توجد نتائج مطابقة للبحث أو الفلترة'),
    ).toBeInTheDocument()
  })

  it('تعرض حالة الخطأ مع إعادة المحاولة', async () => {
    const user = userEvent.setup()
    const fallback = createMockProductsService([seedProduct(0)], 0)
    const service: ProductsService = {
      listProducts: vi
        .fn()
        .mockRejectedValueOnce(new Error('network'))
        .mockImplementation(() => fallback.listProducts()),
      createProduct: fallback.createProduct,
      updateProduct: fallback.updateProduct,
      adjustProductQuantity: fallback.adjustProductQuantity,
    }
    renderProducts(service)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر تحميل قائمة المنتجات',
    )

    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
    expect(await screen.findByText('منتج رقم 1')).toBeInTheDocument()
  })
})
