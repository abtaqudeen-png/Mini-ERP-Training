// تنسيق أرقام لوحة التحكم: عملة وأعداد ونسب وتواريخ عربية
// بأرقام لاتينية موحدة مع بقية واجهات النظام

const currencyFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn', {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 0,
})

const compactFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const numberFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn')

const dateFormatter = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

export function formatCompact(value: number): string {
  return compactFormatter.format(value)
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}٪`
}

export function formatGrowth(value: number | null): string {
  if (value === null) {
    return 'لا توجد فترة سابقة للمقارنة'
  }
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}٪ عن الفترة السابقة`
}

export function formatDate(date: Date): string {
  return dateFormatter.format(date)
}
