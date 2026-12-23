// نموذج إضافة منتج جديد أو تعديل منتج موجود
import { useState } from 'react'
import { Form, InputNumber } from 'antd'
import type { Rule } from 'antd/es/form'

import AppAlert from '../../components/feedback/AppAlert'
import AppModal from '../../components/feedback/AppModal'
import AppInput from '../../components/forms/AppInput'
import AppRadio from '../../components/forms/AppRadio'
import AppSelect from '../../components/forms/AppSelect'
import { PRODUCT_CATEGORIES } from './mockProductsService'
import type { Product, ProductInput } from './mockProductsService'

interface ProductFormModalProps {
  open: boolean
  // المنتج عند التعديل، وnull عند الإضافة
  product: Product | null
  onCancel: () => void
  onSubmit: (input: ProductInput) => Promise<void>
}

const codeRules: Rule[] = [
  { required: true, message: 'أدخل رمز المنتج.' },
  {
    pattern: /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/,
    message: 'الرمز أحرف أو أرقام وشرطات فقط، من حرفين إلى 30 حرفًا.',
  },
]

const nameRules: Rule[] = [
  { required: true, message: 'أدخل اسم المنتج.' },
  { min: 2, message: 'اسم المنتج قصير جدًا.' },
  { max: 100, message: 'اسم المنتج طويل جدًا.' },
]

const salePriceRules: Rule[] = [
  { required: true, message: 'أدخل سعر البيع.' },
  {
    type: 'number',
    min: 0.01,
    message: 'سعر البيع يجب أن يكون أكبر من صفر.',
  },
]

const purchaseCostRules: Rule[] = [
  { required: true, message: 'أدخل تكلفة الشراء.' },
  {
    type: 'number',
    min: 0,
    message: 'تكلفة الشراء لا يمكن أن تكون سالبة.',
  },
]

const quantityRules: Rule[] = [
  { required: true, message: 'أدخل الكمية المتاحة.' },
  {
    type: 'number',
    min: 0,
    message: 'الكمية المتاحة لا يمكن أن تكون سالبة.',
  },
]

function ProductFormModal({
  open,
  product,
  onCancel,
  onSubmit,
}: ProductFormModalProps) {
  const [form] = Form.useForm<ProductInput>()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEditing = product !== null

  const handleFinish = async (values: ProductInput) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      // خطأ من الخدمة مثل تكرار الرمز: يبقى النموذج مفتوحًا للتصحيح
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'حدث خطأ أثناء حفظ المنتج. حاول مرة أخرى.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppModal
      open={open}
      title={isEditing ? `تعديل بيانات المنتج — ${product.name}` : 'إضافة منتج جديد'}
      okText={isEditing ? 'حفظ التعديلات' : 'إضافة المنتج'}
      cancelText="إلغاء"
      confirmLoading={submitting}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={560}
    >
      {submitError && (
        <AppAlert
          className="product-form-error"
          type="error"
          title={submitError}
          role="alert"
        />
      )}

      <Form<ProductInput>
        form={form}
        layout="vertical"
        initialValues={
          product
            ? {
                code: product.code,
                name: product.name,
                category: product.category,
                salePrice: product.salePrice,
                purchaseCost: product.purchaseCost,
                quantity: product.quantity,
                status: product.status,
              }
            : { status: 'active', quantity: 0 }
        }
        onFinish={(values) => void handleFinish(values)}
        requiredMark={false}
      >
        <div className="product-form-row">
          <Form.Item label="رمز المنتج" name="code" rules={codeRules}>
            <AppInput placeholder="مثال: SKU-029" dir="ltr" autoFocus />
          </Form.Item>

          <Form.Item
            label="التصنيف"
            name="category"
            rules={[{ required: true, message: 'اختر تصنيف المنتج.' }]}
          >
            <AppSelect
              placeholder="اختر التصنيف"
              allowClear={false}
              options={PRODUCT_CATEGORIES.map((category) => ({
                value: category,
                label: category,
              }))}
            />
          </Form.Item>
        </div>

        <Form.Item label="اسم المنتج" name="name" rules={nameRules}>
          <AppInput placeholder="مثال: ورق طباعة A4 — كرتون" />
        </Form.Item>

        <div className="product-form-row">
          <Form.Item
            label="سعر البيع (ر.س.)"
            name="salePrice"
            rules={salePriceRules}
          >
            <InputNumber
              className="product-form-number"
              min={0}
              step={0.5}
              placeholder="0.00"
              dir="ltr"
            />
          </Form.Item>

          <Form.Item
            label="تكلفة الشراء (ر.س.)"
            name="purchaseCost"
            rules={purchaseCostRules}
          >
            <InputNumber
              className="product-form-number"
              min={0}
              step={0.5}
              placeholder="0.00"
              dir="ltr"
            />
          </Form.Item>
        </div>

        <div className="product-form-row">
          <Form.Item
            label="الكمية المتاحة"
            name="quantity"
            rules={quantityRules}
          >
            <InputNumber
              className="product-form-number"
              min={0}
              step={1}
              precision={0}
              placeholder="0"
              dir="ltr"
            />
          </Form.Item>

          <Form.Item
            label="حالة المنتج"
            name="status"
            rules={[{ required: true, message: 'اختر حالة المنتج.' }]}
          >
            <AppRadio.Group>
              <AppRadio value="active">نشط</AppRadio>
              <AppRadio value="inactive">موقوف</AppRadio>
            </AppRadio.Group>
          </Form.Item>
        </div>
      </Form>
    </AppModal>
  )
}

export default ProductFormModal
