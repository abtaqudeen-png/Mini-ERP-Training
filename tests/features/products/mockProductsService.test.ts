// اختبارات خدمة بيانات المنتجات الوهمية PRODUCTS-001
import { describe, expect, it } from 'vitest'

import {
  createMockProductsService,
  stockStateOf,
} from '../../../src/features/products/mockProductsService'
import type { ProductInput } from '../../../src/features/products/mockProductsService'

const newProduct: ProductInput = {
  code: ' sku-900 ',
  name: 'منتج اختبار جديد',
  category: 'أجهزة إلكترونية',
  salePrice: 250,
  purchaseCost: 180,
  quantity: 15,
  status: 'active',
}

describe('خدمة بيانات المنتجات الوهمية', () => {
  it('تعيد قائمة المنتجات الافتراضية بتصنيفات وحالات متنوعة', async () => {
    const service = createMockProductsService(undefined, 0)
    const products = await service.listProducts()

    expect(products.length).toBeGreaterThan(10)
    expect(new Set(products.map((product) => product.category)).size).toBeGreaterThan(3)
    expect(products.some((product) => product.status === 'inactive')).toBe(true)
    expect(products.some((product) => stockStateOf(product) === 'out')).toBe(true)
    expect(products.some((product) => stockStateOf(product) === 'low')).toBe(true)
  })

  it('تضيف منتجًا جديدًا مع تطبيع الرمز', async () => {
    const service = createMockProductsService([], 0)
    const created = await service.createProduct(newProduct)

    expect(created.code).toBe('SKU-900')
    expect(created.createdAt).toBeInstanceOf(Date)

    const products = await service.listProducts()
    expect(products).toHaveLength(1)
    expect(products[0].name).toBe('منتج اختبار جديد')
  })

  it('ترفض تكرار رمز المنتج دون حساسية لحالة الأحرف', async () => {
    const service = createMockProductsService([], 0)
    await service.createProduct(newProduct)

    await expect(
      service.createProduct({ ...newProduct, code: 'SKU-900' }),
    ).rejects.toThrow('رمز المنتج مستخدم لمنتج آخر')
  })

  it('ترفض الأسعار والكميات السالبة وسعر بيع صفرًا', async () => {
    const service = createMockProductsService([], 0)

    await expect(
      service.createProduct({ ...newProduct, salePrice: 0 }),
    ).rejects.toThrow('سعر البيع يجب أن يكون أكبر من صفر')
    await expect(
      service.createProduct({ ...newProduct, salePrice: -10 }),
    ).rejects.toThrow('سعر البيع يجب أن يكون أكبر من صفر')
    await expect(
      service.createProduct({ ...newProduct, purchaseCost: -1 }),
    ).rejects.toThrow('تكلفة الشراء لا يمكن أن تكون سالبة')
    await expect(
      service.createProduct({ ...newProduct, quantity: -3 }),
    ).rejects.toThrow('الكمية المتاحة لا يمكن أن تكون سالبة')
  })

  it('تعدل منتجًا موجودًا وتحفظ تاريخ إضافته', async () => {
    const service = createMockProductsService([], 0)
    const created = await service.createProduct(newProduct)

    const updated = await service.updateProduct(created.id, {
      ...newProduct,
      name: 'اسم معدل',
      quantity: 0,
      status: 'inactive',
    })

    expect(updated.name).toBe('اسم معدل')
    expect(updated.quantity).toBe(0)
    expect(updated.status).toBe('inactive')
    expect(updated.createdAt).toEqual(created.createdAt)
  })

  it('ترفض تعديل منتج غير موجود أو برمز مكرر', async () => {
    const service = createMockProductsService([], 0)
    await service.createProduct(newProduct)
    const second = await service.createProduct({
      ...newProduct,
      code: 'SKU-901',
    })

    await expect(
      service.updateProduct('missing-id', newProduct),
    ).rejects.toThrow('المنتج المطلوب غير موجود')
    await expect(
      service.updateProduct(second.id, newProduct),
    ).rejects.toThrow('رمز المنتج مستخدم لمنتج آخر')
  })

  it('تشتق حالة المخزون من الكمية', () => {
    expect(stockStateOf({ quantity: 0 })).toBe('out')
    expect(stockStateOf({ quantity: 5 })).toBe('low')
    expect(stockStateOf({ quantity: 10 })).toBe('low')
    expect(stockStateOf({ quantity: 11 })).toBe('available')
  })
})
