// استيراد النافذة المنبثقة من Ant Design
import { Modal } from 'antd'
import type { ModalProps } from 'antd'

// اعتماد خصائص Ant Design الأصلية لتسهيل التوسع مستقبلًا
type AppModalProps = ModalProps

// نافذة منبثقة موحدة، مثل تأكيد الحذف أو نموذج إضافة سريع
// أزرارها بالعربية افتراضيًا وتُدمَّر محتوياتها عند الإخفاء حتى لا تبقى حالة قديمة
function AppModal({
  centered = true,
  destroyOnHidden = true,
  okText = 'تأكيد',
  cancelText = 'إلغاء',
  children,
  ...props
}: AppModalProps) {
  return (
    <Modal
      centered={centered}
      destroyOnHidden={destroyOnHidden}
      okText={okText}
      cancelText={cancelText}
      {...props}
    >
      {children}
    </Modal>
  )
}

export default AppModal
