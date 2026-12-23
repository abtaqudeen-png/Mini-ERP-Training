// اختبارات خدمة إعدادات النظام SETTINGS-001: حفظ محلي وتحقق واستبدال تخزين
import { describe, expect, it } from 'vitest'

import {
  DEFAULT_SETTINGS,
  createSettingsService,
  validateSettings,
} from '../../../src/features/settings/settingsService'
import type { SettingsStorage } from '../../../src/features/settings/settingsService'

function memoryStorage(initial: string | null = null) {
  let value = initial
  const storage: SettingsStorage = {
    load: () => value,
    save: (next) => {
      value = next
    },
  }
  return { storage, read: () => value }
}

describe('خدمة إعدادات النظام', () => {
  it('تبدأ بالقيم الافتراضية وتحفظ التعديل في التخزين المحلي', () => {
    const { storage, read } = memoryStorage()
    const service = createSettingsService(storage)
    expect(service.getSettings()).toEqual(DEFAULT_SETTINGS)

    const updated = service.updateSettings({
      ...DEFAULT_SETTINGS,
      sellerName: 'مؤسسة الأفق للتجارة',
      defaultVatRatePercent: 15,
      simplifiedExceptionThresholdHalalas: 50_000,
    })
    expect(updated.sellerName).toBe('مؤسسة الأفق للتجارة')
    expect(read()).toContain('مؤسسة الأفق للتجارة')

    // خدمة جديدة على التخزين نفسه تستعيد المحفوظ
    const restored = createSettingsService(storage)
    expect(restored.getSettings().sellerName).toBe('مؤسسة الأفق للتجارة')
    expect(restored.getSettings().simplifiedExceptionThresholdHalalas).toBe(50_000)
  })

  it('ترفض رقمًا ضريبيًا أو نسبة أو حدًا غير صالح', () => {
    const { storage } = memoryStorage()
    const service = createSettingsService(storage)
    expect(() =>
      service.updateSettings({ ...DEFAULT_SETTINGS, sellerVatNumber: '123' }),
    ).toThrow(/15 رقمًا/)
    expect(() =>
      service.updateSettings({ ...DEFAULT_SETTINGS, defaultVatRatePercent: 150 }),
    ).toThrow(/بين 0٪ و100٪/)
    expect(() =>
      service.updateSettings({
        ...DEFAULT_SETTINGS,
        simplifiedExceptionThresholdHalalas: 0,
      }),
    ).toThrow(/أكبر من صفر/)
    expect(validateSettings(DEFAULT_SETTINGS)).toEqual([])
  })

  it('بيانات تخزين تالفة أو غير صالحة تعود للافتراضي، والاستعادة تحفظ', () => {
    const { storage } = memoryStorage('{تالف')
    const service = createSettingsService(storage)
    expect(service.getSettings()).toEqual(DEFAULT_SETTINGS)

    service.updateSettings({ ...DEFAULT_SETTINGS, sellerName: 'اسم مؤقت' })
    expect(service.resetSettings()).toEqual(DEFAULT_SETTINGS)
    expect(createSettingsService(storage).getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('تُعلم المشتركين عند الحفظ', () => {
    const { storage } = memoryStorage()
    const service = createSettingsService(storage)
    const seen: string[] = []
    const unsubscribe = service.subscribe((s) => seen.push(s.sellerName))
    service.updateSettings({ ...DEFAULT_SETTINGS, sellerName: 'منشأة جديدة' })
    unsubscribe()
    service.updateSettings({ ...DEFAULT_SETTINGS, sellerName: 'أخرى' })
    expect(seen).toEqual(['منشأة جديدة'])
  })
})
