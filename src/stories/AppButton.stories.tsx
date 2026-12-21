
import type { Meta, StoryObj } from '@storybook/react-vite'
import AppButton from '../components/ui/AppButton'

const meta = {
  title: 'المكونات/الأزرار',
  component: AppButton,
  tags: ['autodocs'],
  args: {
    children: 'حفظ البيانات',
    type: 'primary',
    size: 'middle',
    disabled: false,
    loading: false,
    danger: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['primary', 'default', 'dashed', 'text', 'link'],
      description: 'نوع الزر',
    },
    size: {
      control: 'select',
      options: ['small', 'middle', 'large'],
      description: 'حجم الزر',
    },
    children: {
      control: 'text',
      description: 'النص الظاهر على الزر',
    },
    disabled: {
      control: 'boolean',
      description: 'تعطيل الزر',
    },
    loading: {
      control: 'boolean',
      description: 'عرض حالة التحميل',
    },
    danger: {
      control: 'boolean',
      description: 'حالة الإجراء الخطر',
    },
  },
} satisfies Meta<typeof AppButton>

export default meta

type Story = StoryObj<typeof meta>

// العرض الأساسي، ويمكن تغيير خصائصه من لوحة التحكم
export const الزر: Story = {}

// حالات وأحجام مختلفة للمقارنة
export const جميع_الأحجام: Story = {
  render: () => (
    <div dir="rtl" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <AppButton size="small">صغير</AppButton>
      <AppButton size="middle">متوسط</AppButton>
      <AppButton size="large">كبير</AppButton>
    </div>
  ),
}

export const أنواع_الأزرار: Story = {
  render: () => (
    <div dir="rtl" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <AppButton type="primary">أساسي</AppButton>
      <AppButton>افتراضي</AppButton>
      <AppButton type="dashed">متقطع</AppButton>
      <AppButton type="text">نصي</AppButton>
      <AppButton type="link">رابط</AppButton>
      <AppButton danger>حذف</AppButton>
    </div>
  ),
}
