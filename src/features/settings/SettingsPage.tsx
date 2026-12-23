// شاشة إعدادات النظام SETTINGS-001
//
// بيانات المنشأة للفواتير والمعاينة والطباعة، والرقم الضريبي،
// ونسبة الضريبة الافتراضية، وحد استثناء نوع الفاتورة. الحفظ محلي
// عبر settingsService وتستهلكه خدمات الفواتير والحسابات والمعاينة
// فورًا دون قيم ثابتة في المكونات.
import { useState } from 'react'
import { Form, InputNumber } from 'antd'
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons'

import AppAlert from '../../components/feedback/AppAlert'
import AppInput from '../../components/forms/AppInput'
import AppTextArea from '../../components/forms/AppTextArea'
import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'
import { fromHalalas, toHalalas } from '../sales-invoice/invoiceCalculations'
import { settingsService } from './settingsService'
import type { SettingsService, SystemSettings } from './settingsService'
import './SettingsPage.css'

interface SettingsPageProps {
  service?: SettingsService
}

interface SettingsFormValues {
  sellerName: string
  sellerVatNumber: string
  commercialRegister: string
  address: string
  phone: string
  email: string
  defaultVatRatePercent: number
  // حد الاستثناء بالريال في الواجهة، ويُحفظ بالهللات في الخدمة
  simplifiedExceptionThresholdSar: number
}

function toFormValues(settings: SystemSettings): SettingsFormValues {
  return {
    sellerName: settings.sellerName,
    sellerVatNumber: settings.sellerVatNumber,
    commercialRegister: settings.commercialRegister,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    defaultVatRatePercent: settings.defaultVatRatePercent,
    simplifiedExceptionThresholdSar: fromHalalas(
      settings.simplifiedExceptionThresholdHalalas,
    ),
  }
}

function SettingsPage({ service = settingsService }: SettingsPageProps) {
  const [form] = Form.useForm<SettingsFormValues>()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleFinish = (values: SettingsFormValues) => {
    setSaving(true)
    setSuccessMessage(null)
    setErrorMessage(null)
    try {
      service.updateSettings({
        sellerName: values.sellerName,
        sellerVatNumber: values.sellerVatNumber,
        commercialRegister: values.commercialRegister ?? '',
        address: values.address,
        phone: values.phone ?? '',
        email: values.email ?? '',
        defaultVatRatePercent: values.defaultVatRatePercent,
        simplifiedExceptionThresholdHalalas: toHalalas(
          values.simplifiedExceptionThresholdSar,
        ),
      })
      setSuccessMessage(
        'تم حفظ الإعدادات محليًا، وستُستخدم في الفواتير والمعاينة والطباعة.',
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'تعذر حفظ الإعدادات. حاول مرة أخرى.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    const defaults = service.resetSettings()
    form.setFieldsValue(toFormValues(defaults))
    setErrorMessage(null)
    setSuccessMessage('تمت استعادة الإعدادات الافتراضية وحفظها محليًا.')
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <div>
          <h1 className="settings-title">إعدادات النظام</h1>
          <p className="settings-subtitle">
            بيانات المنشأة والضريبة المستخدمة في الفواتير والمعاينة
            والطباعة، محفوظة محليًا على هذا الجهاز.
          </p>
        </div>
      </header>

      {successMessage && (
        <AppAlert
          type="success"
          title={successMessage}
          role="status"
          closable
          onClose={() => setSuccessMessage(null)}
        />
      )}
      {errorMessage && (
        <AppAlert type="error" title={errorMessage} role="alert" />
      )}

      <AppAlert
        type="info"
        title="القيم الابتدائية بيانات وهمية للتجربة"
        description="حرّر بيانات المنشأة والرقم الضريبي قبل أي استخدام فعلي. رمز QR في المعاينة تجريبي ولا يمتثل لمتطلبات زاتكا."
      />

      <AppCard className="settings-card">
        <Form<SettingsFormValues>
          form={form}
          layout="vertical"
          initialValues={toFormValues(service.getSettings())}
          onFinish={handleFinish}
        >
          <h2 className="settings-section-title">بيانات المنشأة</h2>
          <div className="settings-row">
            <Form.Item
              label="اسم المنشأة"
              name="sellerName"
              rules={[
                { required: true, message: 'أدخل اسم المنشأة.' },
                { min: 2, message: 'اسم المنشأة قصير جدًا.' },
                { max: 120, message: 'اسم المنشأة طويل جدًا.' },
              ]}
            >
              <AppInput placeholder="اسم المنشأة كما يظهر في الفاتورة" />
            </Form.Item>
            <Form.Item
              label="الرقم الضريبي للمنشأة"
              name="sellerVatNumber"
              rules={[
                { required: true, message: 'أدخل الرقم الضريبي للمنشأة.' },
                {
                  pattern: /^3\d{13}3$/,
                  message:
                    'الرقم الضريبي يجب أن يتكون من 15 رقمًا يبدأ وينتهي بالرقم 3.',
                },
              ]}
            >
              <AppInput dir="ltr" placeholder="300000000000003" />
            </Form.Item>
          </div>
          <div className="settings-row">
            <Form.Item
              label="رقم السجل التجاري (اختياري)"
              name="commercialRegister"
              rules={[
                {
                  pattern: /^(\d{10})?$/,
                  message: 'رقم السجل التجاري يجب أن يتكون من 10 أرقام.',
                },
              ]}
            >
              <AppInput dir="ltr" placeholder="1010000000" />
            </Form.Item>
            <Form.Item
              label="رقم الهاتف (اختياري)"
              name="phone"
              rules={[
                {
                  validator: (_rule, value: string) =>
                    !value ||
                    /^0\d{8,9}$/.test(value.replace(/[\s-]/g, ''))
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error('أدخل رقم هاتف سعوديًا صحيحًا يبدأ بـ 0.'),
                        ),
                },
              ]}
            >
              <AppInput dir="ltr" placeholder="05xxxxxxxx" />
            </Form.Item>
          </div>
          <div className="settings-row">
            <Form.Item
              label="البريد الإلكتروني (اختياري)"
              name="email"
              rules={[{ type: 'email', message: 'أدخل بريدًا إلكترونيًا صحيحًا.' }]}
            >
              <AppInput dir="ltr" placeholder="info@example.sa" />
            </Form.Item>
            <Form.Item
              label="عنوان المنشأة"
              name="address"
              rules={[
                { required: true, message: 'أدخل عنوان المنشأة.' },
                { min: 5, message: 'العنوان قصير جدًا.' },
                { max: 200, message: 'العنوان طويل جدًا.' },
              ]}
            >
              <AppTextArea rows={1} placeholder="المدينة — المملكة العربية السعودية" />
            </Form.Item>
          </div>

          <h2 className="settings-section-title">الضريبة ونوع الفاتورة</h2>
          <div className="settings-row">
            <Form.Item
              label="نسبة ضريبة القيمة المضافة الافتراضية ٪"
              name="defaultVatRatePercent"
              rules={[
                { required: true, message: 'أدخل نسبة الضريبة الافتراضية.' },
                {
                  type: 'number',
                  min: 0,
                  max: 100,
                  message: 'النسبة يجب أن تكون بين 0٪ و100٪.',
                },
              ]}
            >
              <InputNumber
                min={0}
                max={100}
                step={0.5}
                className="settings-number"
                aria-label="نسبة ضريبة القيمة المضافة الافتراضية"
              />
            </Form.Item>
            <Form.Item
              label="حد استثناء الفاتورة المبسطة (ر.س)"
              name="simplifiedExceptionThresholdSar"
              rules={[
                { required: true, message: 'أدخل حد استثناء الفاتورة المبسطة.' },
                {
                  type: 'number',
                  min: 0.01,
                  message: 'الحد يجب أن يكون أكبر من صفر.',
                },
              ]}
              extra="وفق استثناء المادة 53: توريدات تقل قيمتها عن هذا الحد قد تصدر بمبسطة عند انطباق الشروط."
            >
              <InputNumber
                min={0.01}
                step={50}
                className="settings-number"
                aria-label="حد استثناء الفاتورة المبسطة بالريال"
              />
            </Form.Item>
          </div>

          <div className="settings-actions">
            <AppButton
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined aria-hidden />}
              loading={saving}
            >
              حفظ الإعدادات
            </AppButton>
            <AppButton
              icon={<ReloadOutlined aria-hidden />}
              onClick={handleReset}
            >
              استعادة الافتراضي
            </AppButton>
          </div>
        </Form>
      </AppCard>

      <p className="settings-screen-id" aria-hidden="true">
        SETTINGS-001
      </p>
    </div>
  )
}

export default SettingsPage
