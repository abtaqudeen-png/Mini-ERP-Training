
import type { Meta, StoryObj } from '@storybook/react-vite'
import AppInput from '../components/forms/AppInput'

const meta = {
  title: 'المكونات/حقول الإدخال',
  component: AppInput,
  tags: ['autodocs'],
  args: {
    placeholder: 'أدخل اسم العميل',
    size: 'middle',
    disabled: false,
    allowClear: true,
  },
  argTypes: {
    placeholder: {
      control: 'text',
      description: 'النص الإرشادي',
    },
    size: {
      control: 'select',
      options: ['small', 'middle', 'large'],
      description: 'حجم الحقل',
    },
    disabled: {
      control: 'boolean',
      description: 'تعطيل الحقل',
    },
    allowClear: {
      control: 'boolean',
      description: 'إظهار زر المسح',
    },
  },
} satisfies Meta<typeof AppInput>

export default meta

type Story = StoryObj<typeof meta>

// الحقل الأساسي مع إمكانية تعديل خصائصه
export const الحقل: Story = {}

// مقارنة أحجام الحقل
export const جميع_الأحجام: Story = {
  render: () => (
    <div dir="rtl" style={{
      display: 'grid',
      gap: 16,
      maxWidth: 420,
    }}>
      <AppInput size="small" placeholder="حقل صغير" />
      <AppInput size="middle" placeholder="حقل متوسط" />
      <AppInput size="large" placeholder="حقل كبير" />
    </div>
  ),
}

// حالات الاستخدام المختلفة
export const حالات_الحقل: Story = {
  render: () => (
    <div dir="rtl" style={{
      display: 'grid',
      gap: 16,
      maxWidth: 420,
    }}>
      <AppInput placeholder="اسم العميل" />
      <AppInput placeholder="البريد الإلكتروني" status="error" />
      <AppInput placeholder="حقل معطل" disabled />
      <AppInput placeholder="حقل للقراءة فقط" readOnly />
    </div>
  ),
}
