// استيراد الزر الأساسي من Ant Design
import { Button } from 'antd'
import type { ButtonProps } from 'antd'

// استخدام خصائص Ant Design مع إمكانية التوسع مستقبلًا
type AppButtonProps = ButtonProps

// الزر الموحد لجميع واجهات النظام
function AppButton({
  children,
  size = 'middle',
  htmlType = 'button',
  ...props
}: AppButtonProps) {
  return (
    <Button
      size={size}
      htmlType={htmlType}
      {...props}
    >
      {children}
    </Button>
  )
}

export default AppButton