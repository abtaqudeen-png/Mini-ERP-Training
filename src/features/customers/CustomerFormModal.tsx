// نموذج إضافة عميل جديد أو تعديل عميل موجود
import { useState } from 'react'
import { Form } from 'antd'
import type { Rule } from 'antd/es/form'

import AppAlert from '../../components/feedback/AppAlert'
import AppModal from '../../components/feedback/AppModal'
import AppInput from '../../components/forms/AppInput'
import AppRadio from '../../components/forms/AppRadio'
import AppTextArea from '../../components/forms/AppTextArea'
import type {
  Customer,
  CustomerInput,
} from './mockCustomersService'

interface CustomerFormModalProps {
  open: boolean
  // العميل عند التعديل، وnull عند الإضافة
  customer: Customer | null
  onCancel: () => void
  onSubmit: (input: CustomerInput) => Promise<void>
}

const PHONE_PATTERN = /^05\d{8}$/

const nameRules: Rule[] = [
  { required: true, message: 'أدخل اسم العميل.' },
  { min: 2, message: 'اسم العميل قصير جدًا.' },
  { max: 80, message: 'اسم العميل طويل جدًا.' },
]

const phoneRules: Rule[] = [
  { required: true, message: 'أدخل رقم الهاتف.' },
  {
    validator: (_rule, value: string) =>
      !value || PHONE_PATTERN.test(value.replace(/[\s-]/g, ''))
        ? Promise.resolve()
        : Promise.reject(
            new Error(
              'أدخل رقم جوال سعودي صحيحًا يبدأ بـ 05 ويتكون من 10 أرقام.',
            ),
          ),
  },
]

const emailRules: Rule[] = [
  { required: true, message: 'أدخل البريد الإلكتروني.' },
  { type: 'email', message: 'أدخل بريدًا إلكترونيًا صحيحًا.' },
]

const addressRules: Rule[] = [
  { required: true, message: 'أدخل عنوان العميل.' },
  { min: 5, message: 'العنوان قصير جدًا، اذكر المدينة والحي على الأقل.' },
  { max: 200, message: 'العنوان طويل جدًا.' },
]

function CustomerFormModal({
  open,
  customer,
  onCancel,
  onSubmit,
}: CustomerFormModalProps) {
  const [form] = Form.useForm<CustomerInput>()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEditing = customer !== null

  const handleFinish = async (values: CustomerInput) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      // خطأ من الخدمة مثل تكرار الهاتف: يبقى النموذج مفتوحًا للتصحيح
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'حدث خطأ أثناء حفظ العميل. حاول مرة أخرى.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppModal
      open={open}
      title={isEditing ? `تعديل بيانات العميل — ${customer.name}` : 'إضافة عميل جديد'}
      okText={isEditing ? 'حفظ التعديلات' : 'إضافة العميل'}
      cancelText="إلغاء"
      confirmLoading={submitting}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={560}
    >
      {submitError && (
        <AppAlert
          className="customer-form-error"
          type="error"
          title={submitError}
          role="alert"
        />
      )}

      <Form<CustomerInput>
        form={form}
        layout="vertical"
        initialValues={
          customer
            ? {
                name: customer.name,
                type: customer.type,
                phone: customer.phone,
                email: customer.email,
                address: customer.address,
                notes: customer.notes,
              }
            : { type: 'individual', notes: '' }
        }
        onFinish={(values) => void handleFinish(values)}
        requiredMark={false}
      >
        <Form.Item
          label="اسم العميل"
          name="name"
          rules={nameRules}
        >
          <AppInput placeholder="مثال: مؤسسة النور التجارية" autoFocus />
        </Form.Item>

        <Form.Item
          label="نوع العميل"
          name="type"
          rules={[{ required: true, message: 'اختر نوع العميل.' }]}
        >
          <AppRadio.Group>
            <AppRadio value="individual">فرد</AppRadio>
            <AppRadio value="organization">منشأة</AppRadio>
          </AppRadio.Group>
        </Form.Item>

        <div className="customer-form-row">
          <Form.Item label="رقم الهاتف" name="phone" rules={phoneRules}>
            <AppInput placeholder="05xxxxxxxx" inputMode="tel" dir="ltr" />
          </Form.Item>

          <Form.Item
            label="البريد الإلكتروني"
            name="email"
            rules={emailRules}
          >
            <AppInput
              placeholder="name@example.com"
              inputMode="email"
              dir="ltr"
            />
          </Form.Item>
        </div>

        <Form.Item label="العنوان" name="address" rules={addressRules}>
          <AppInput placeholder="المدينة — الحي، الشارع" />
        </Form.Item>

        <Form.Item
          label="ملاحظات (اختياري)"
          name="notes"
          rules={[{ max: 300, message: 'الملاحظات طويلة جدًا.' }]}
        >
          <AppTextArea
            placeholder="أي ملاحظات مهمة عن العميل"
            maxLength={300}
            showCount
          />
        </Form.Item>
      </Form>
    </AppModal>
  )
}

export default CustomerFormModal
