// استيراد التنبيه من Ant Design
import { Alert } from 'antd'
import type { AlertProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppAlertProps = AlertProps

// تنبيه موحد داخل الصفحة، مثل نجاح الحفظ أو خطأ في البيانات
function AppAlert({
  type = 'info',
  showIcon = true,
  ...props
}: AppAlertProps) {
  return (
    <Alert
      type={type}
      showIcon={showIcon}
      {...props}
    />
  )
}

export default AppAlert
