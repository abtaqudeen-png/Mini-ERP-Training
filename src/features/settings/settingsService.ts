// خدمة إعدادات النظام SETTINGS-001
//
// مصدر واحد لبيانات المنشأة ونسبة الضريبة الافتراضية وحد استثناء
// نوع الفاتورة، تستهلكه خدمات الفواتير والحسابات والمعاينة بدل قيم
// ثابتة في المكونات. الحفظ محلي في localStorage خلف واجهة تخزين
// قابلة للاستبدال لاحقًا (قاعدة بيانات أو خدمة خلفية) دون تغيير
// المستهلكين. القيم الابتدائية وهمية موضحة في شاشة الإعدادات حتى
// يحررها المستخدم.

import { invoiceConfig } from '../sales-invoice/invoiceConfig'

export interface SystemSettings {
  sellerName: string
  sellerVatNumber: string
  commercialRegister: string
  address: string
  phone: string
  email: string
  defaultVatRatePercent: number
  simplifiedExceptionThresholdHalalas: number
}

export const DEFAULT_SETTINGS: SystemSettings = {
  sellerName: invoiceConfig.seller.name,
  sellerVatNumber: invoiceConfig.seller.vatNumber,
  commercialRegister: invoiceConfig.seller.commercialRegister,
  address: invoiceConfig.seller.address,
  phone: '',
  email: '',
  defaultVatRatePercent: invoiceConfig.defaultVatRatePercent,
  simplifiedExceptionThresholdHalalas:
    invoiceConfig.simplifiedExceptionThresholdHalalas,
}

export const SETTINGS_STORAGE_KEY = 'mini-erp-settings-v1'

export interface SettingsStorage {
  load: () => string | null
  save: (value: string) => void
}

export const localStorageSettingsStorage: SettingsStorage = {
  load: () => {
    try {
      return window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    } catch {
      return null
    }
  },
  save: (value) => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, value)
    } catch {
      // التخزين المحلي قد لا يتوفر؛ تبقى الإعدادات في الذاكرة للجلسة
    }
  },
}

// تحقق الإعدادات في الخدمة نفسها، لا في الواجهة وحدها
export function validateSettings(settings: SystemSettings): string[] {
  const errors: string[] = []
  if (settings.sellerName.trim().length < 2) {
    errors.push('أدخل اسم المنشأة.')
  }
  if (!/^3\d{13}3$/.test(settings.sellerVatNumber.trim())) {
    errors.push('الرقم الضريبي للمنشأة يجب أن يتكون من 15 رقمًا يبدأ وينتهي بالرقم 3.')
  }
  if (
    settings.commercialRegister.trim() !== '' &&
    !/^\d{10}$/.test(settings.commercialRegister.trim())
  ) {
    errors.push('رقم السجل التجاري يجب أن يتكون من 10 أرقام.')
  }
  if (settings.address.trim().length < 5) {
    errors.push('أدخل عنوان المنشأة.')
  }
  if (
    settings.phone.trim() !== '' &&
    !/^0\d{8,9}$/.test(settings.phone.replace(/[\s-]/g, ''))
  ) {
    errors.push('أدخل رقم هاتف سعوديًا صحيحًا يبدأ بـ 0.')
  }
  if (
    settings.email.trim() !== '' &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.trim())
  ) {
    errors.push('أدخل بريدًا إلكترونيًا صحيحًا.')
  }
  if (
    !Number.isFinite(settings.defaultVatRatePercent) ||
    settings.defaultVatRatePercent < 0 ||
    settings.defaultVatRatePercent > 100
  ) {
    errors.push('نسبة الضريبة الافتراضية يجب أن تكون بين 0٪ و100٪.')
  }
  if (
    !Number.isInteger(settings.simplifiedExceptionThresholdHalalas) ||
    settings.simplifiedExceptionThresholdHalalas <= 0
  ) {
    errors.push('حد استثناء الفاتورة المبسطة يجب أن يكون مبلغًا أكبر من صفر.')
  }
  return errors
}

function sanitize(parsed: unknown): SystemSettings {
  if (typeof parsed !== 'object' || parsed === null) {
    return { ...DEFAULT_SETTINGS }
  }
  const candidate = { ...DEFAULT_SETTINGS, ...(parsed as Partial<SystemSettings>) }
  return validateSettings(candidate).length === 0
    ? candidate
    : { ...DEFAULT_SETTINGS }
}

export interface SettingsService {
  getSettings: () => SystemSettings
  updateSettings: (settings: SystemSettings) => SystemSettings
  resetSettings: () => SystemSettings
  subscribe: (listener: (settings: SystemSettings) => void) => () => void
}

export function createSettingsService(
  storage: SettingsStorage = localStorageSettingsStorage,
): SettingsService {
  let current: SystemSettings = (() => {
    const raw = storage.load()
    if (!raw) return { ...DEFAULT_SETTINGS }
    try {
      return sanitize(JSON.parse(raw))
    } catch {
      return { ...DEFAULT_SETTINGS }
    }
  })()
  const listeners = new Set<(settings: SystemSettings) => void>()

  function commit(next: SystemSettings): SystemSettings {
    current = { ...next }
    storage.save(JSON.stringify(current))
    listeners.forEach((listener) => listener({ ...current }))
    return { ...current }
  }

  return {
    getSettings: () => ({ ...current }),
    updateSettings(settings) {
      const errors = validateSettings(settings)
      if (errors.length > 0) {
        throw new Error(errors.join(' '))
      }
      return commit({
        ...settings,
        sellerName: settings.sellerName.trim(),
        sellerVatNumber: settings.sellerVatNumber.trim(),
        commercialRegister: settings.commercialRegister.trim(),
        address: settings.address.trim(),
        phone: settings.phone.trim(),
        email: settings.email.trim(),
      })
    },
    resetSettings: () => commit({ ...DEFAULT_SETTINGS }),
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

// خدمة التطبيق الافتراضية: حالة واحدة محفوظة محليًا
export const settingsService = createSettingsService()
