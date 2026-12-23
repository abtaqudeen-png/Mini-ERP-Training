// اختبارات شاشة إعدادات النظام SETTINGS-001
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import { describe, expect, it } from 'vitest'

import { appLocale } from '../../../src/app/locale'
import { appTheme } from '../../../src/app/theme'
import SettingsPage from '../../../src/features/settings/SettingsPage'
import {
  DEFAULT_SETTINGS,
  createSettingsService,
} from '../../../src/features/settings/settingsService'
import type { SettingsStorage } from '../../../src/features/settings/settingsService'

function setup() {
  let value: string | null = null
  const storage: SettingsStorage = {
    load: () => value,
    save: (next) => {
      value = next
    },
  }
  const service = createSettingsService(storage)
  render(
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <SettingsPage service={service} />
    </ConfigProvider>,
  )
  return { service }
}

describe('شاشة إعدادات النظام SETTINGS-001', () => {
  it('تعرض بيانات المنشأة والضريبة وحد الاستثناء مع تنبيه البيانات الوهمية', async () => {
    setup()
    expect(
      await screen.findByRole('heading', { name: 'إعدادات النظام' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('اسم المنشأة')).toHaveValue(
      DEFAULT_SETTINGS.sellerName,
    )
    expect(screen.getByLabelText('الرقم الضريبي للمنشأة')).toHaveValue(
      DEFAULT_SETTINGS.sellerVatNumber,
    )
    expect(screen.getByText(/بيانات وهمية للتجربة/)).toBeInTheDocument()
    expect(screen.getByText(/لا يمتثل لمتطلبات زاتكا/)).toBeInTheDocument()
  })

  it('تحفظ تعديل الاسم والنسبة والحد في الخدمة', async () => {
    const user = userEvent.setup()
    const { service } = setup()
    const name = await screen.findByLabelText('اسم المنشأة')
    await user.clear(name)
    await user.type(name, 'مؤسسة الأفق للتجارة')
    const threshold = screen.getByLabelText('حد استثناء الفاتورة المبسطة بالريال')
    await user.clear(threshold)
    await user.type(threshold, '500')
    await user.click(screen.getByRole('button', { name: /حفظ الإعدادات/ }))

    expect(await screen.findByText(/تم حفظ الإعدادات محليًا/)).toBeInTheDocument()
    expect(service.getSettings().sellerName).toBe('مؤسسة الأفق للتجارة')
    expect(service.getSettings().simplifiedExceptionThresholdHalalas).toBe(50_000)
  })

  it('ترفض رقمًا ضريبيًا غير صالح ولا تحفظ', async () => {
    const user = userEvent.setup()
    const { service } = setup()
    const vat = await screen.findByLabelText('الرقم الضريبي للمنشأة')
    await user.clear(vat)
    await user.type(vat, '12345')
    await user.click(screen.getByRole('button', { name: /حفظ الإعدادات/ }))
    expect(
      await screen.findByText(/15 رقمًا يبدأ وينتهي بالرقم 3/),
    ).toBeInTheDocument()
    expect(service.getSettings().sellerVatNumber).toBe(
      DEFAULT_SETTINGS.sellerVatNumber,
    )
  })

  it('استعادة الافتراضي تعيد القيم في النموذج والخدمة', async () => {
    const user = userEvent.setup()
    const { service } = setup()
    service.updateSettings({ ...DEFAULT_SETTINGS, sellerName: 'اسم مؤقت' })
    await user.click(screen.getByRole('button', { name: /استعادة الافتراضي/ }))
    expect(await screen.findByText(/استعادة الإعدادات الافتراضية/)).toBeInTheDocument()
    expect(service.getSettings()).toEqual(DEFAULT_SETTINGS)
    expect(screen.getByLabelText('اسم المنشأة')).toHaveValue(
      DEFAULT_SETTINGS.sellerName,
    )
  })
})
