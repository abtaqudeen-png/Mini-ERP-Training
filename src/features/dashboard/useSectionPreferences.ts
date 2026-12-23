// تفضيلات أقسام لوحة التحكم: حفظ الأقسام المفتوحة واستعادتها
// عند إعادة فتح التطبيق عبر التخزين المحلي للمتصفح (localStorage)
import { useCallback, useEffect, useState } from 'react'

export const DASHBOARD_SECTIONS = [
  'sales',
  'invoices',
  'customers',
  'products',
  'activity',
] as const

export type DashboardSectionId = (typeof DASHBOARD_SECTIONS)[number]

const STORAGE_KEY = 'mini-erp-dashboard-open-sections-v1'

// افتراضيًا قسما المبيعات والفواتير مفتوحان لتجنب ازدحام الشاشة
const DEFAULT_OPEN: DashboardSectionId[] = ['sales', 'invoices']

function isSectionId(value: unknown): value is DashboardSectionId {
  return (
    typeof value === 'string' &&
    (DASHBOARD_SECTIONS as readonly string[]).includes(value)
  )
}

function readStoredPreferences(): DashboardSectionId[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return DEFAULT_OPEN
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return DEFAULT_OPEN
    }
    return parsed.filter(isSectionId)
  } catch {
    // تخزين غير متاح أو تالف: العودة للافتراضي دون كسر الشاشة
    return DEFAULT_OPEN
  }
}

export function useSectionPreferences() {
  const [openSections, setOpenSections] =
    useState<DashboardSectionId[]>(readStoredPreferences)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(openSections))
    } catch {
      // تجاهل فشل الحفظ حتى لا تتعطل الشاشة
    }
  }, [openSections])

  const expandAll = useCallback(() => {
    setOpenSections([...DASHBOARD_SECTIONS])
  }, [])

  const collapseAll = useCallback(() => {
    setOpenSections([])
  }, [])

  return { openSections, setOpenSections, expandAll, collapseAll }
}
