import { useEffect, useState } from 'react'

import { settingsService } from './settingsService'
import type { SettingsService, SystemSettings } from './settingsService'

// إعدادات حالية تتحدث فور حفظها من شاشة الإعدادات
export function useSettings(
  service: SettingsService = settingsService,
): SystemSettings {
  const [settings, setSettings] = useState<SystemSettings>(() =>
    service.getSettings(),
  )
  useEffect(() => service.subscribe(setSettings), [service])
  return settings
}
