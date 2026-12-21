// استيراد منتقي التاريخ من Ant Design
import { DatePicker } from 'antd'
import type { DatePickerProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppDatePickerProps = DatePickerProps

// منتقي تاريخ موحد لجميع نماذج النظام، مثل تاريخ إصدار الفاتورة واستحقاقها
function AppDatePicker({
  size = 'middle',
  allowClear = true,
  format = 'YYYY-MM-DD',
  placeholder = 'اختر التاريخ',
  ...props
}: AppDatePickerProps) {
  return (
    <DatePicker
      size={size}
      allowClear={allowClear}
      format={format}
      placeholder={placeholder}
      {...props}
    />
  )
}

export default AppDatePicker
