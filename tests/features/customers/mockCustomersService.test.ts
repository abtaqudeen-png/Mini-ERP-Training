// اختبارات خدمة بيانات العملاء الوهمية CUSTOMERS-001
import { describe, expect, it } from 'vitest'

import { createMockCustomersService } from '../../../src/features/customers/mockCustomersService'
import type { CustomerInput } from '../../../src/features/customers/mockCustomersService'

const newCustomer: CustomerInput = {
  name: 'عميل اختبار جديد',
  type: 'individual',
  phone: '055 999-8877',
  email: 'Test.Customer@Example.com',
  address: 'الرياض — حي الاختبار',
  notes: 'ملاحظة اختبار',
}

describe('خدمة بيانات العملاء الوهمية', () => {
  it('تعيد قائمة العملاء الافتراضية بنوعيها', async () => {
    const service = createMockCustomersService(undefined, 0)
    const customers = await service.listCustomers()

    expect(customers.length).toBeGreaterThan(10)
    expect(customers.some((customer) => customer.type === 'individual')).toBe(
      true,
    )
    expect(
      customers.some((customer) => customer.type === 'organization'),
    ).toBe(true)
    expect(customers[0].code).toMatch(/^CUS-\d{3}$/)
  })

  it('تضيف عميلًا جديدًا مع تطبيع الهاتف والبريد ورمز وتواريخ', async () => {
    const service = createMockCustomersService([], 0)
    const created = await service.createCustomer(newCustomer)

    expect(created.phone).toBe('0559998877')
    expect(created.email).toBe('test.customer@example.com')
    expect(created.code).toBe('CUS-001')
    expect(created.createdAt).toBeInstanceOf(Date)

    const customers = await service.listCustomers()
    expect(customers).toHaveLength(1)
    expect(customers[0].name).toBe('عميل اختبار جديد')
  })

  it('ترفض تكرار رقم الهاتف أو البريد الإلكتروني', async () => {
    const service = createMockCustomersService([], 0)
    await service.createCustomer(newCustomer)

    await expect(
      service.createCustomer({
        ...newCustomer,
        email: 'other@example.com',
      }),
    ).rejects.toThrow('رقم الهاتف مسجل لعميل آخر')

    await expect(
      service.createCustomer({
        ...newCustomer,
        phone: '0501112233',
      }),
    ).rejects.toThrow('البريد الإلكتروني مسجل لعميل آخر')
  })

  it('تعدل عميلًا موجودًا وتحفظ بقية بياناته', async () => {
    const service = createMockCustomersService([], 0)
    const created = await service.createCustomer(newCustomer)

    const updated = await service.updateCustomer(created.id, {
      ...newCustomer,
      name: 'اسم معدل',
      type: 'organization',
      notes: '',
    })

    expect(updated.name).toBe('اسم معدل')
    expect(updated.type).toBe('organization')
    expect(updated.code).toBe(created.code)
    expect(updated.createdAt).toEqual(created.createdAt)

    const customers = await service.listCustomers()
    expect(customers[0].name).toBe('اسم معدل')
  })

  it('ترفض تعديل عميل غير موجود', async () => {
    const service = createMockCustomersService([], 0)

    await expect(
      service.updateCustomer('missing-id', newCustomer),
    ).rejects.toThrow('العميل المطلوب غير موجود')
  })

  it('لا تتأثر حالة الخدمة بتعديل القائمة المعادة', async () => {
    const service = createMockCustomersService([], 0)
    await service.createCustomer(newCustomer)

    const first = await service.listCustomers()
    first[0].name = 'تعديل خارجي'
    first.length = 0

    const second = await service.listCustomers()
    expect(second).toHaveLength(1)
    expect(second[0].name).toBe('عميل اختبار جديد')
  })
})
