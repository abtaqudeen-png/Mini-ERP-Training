
import type { Meta, StoryObj } from '@storybook/react-vite'
import AppCard from '../components/ui/AppCard'

const meta = {
  title: 'المكونات/البطاقات',
  component: AppCard,
  tags: ['autodocs'],
  args: {
    title: 'بيانات العميل',
    children: 'يمكن عرض بيانات العميل وتفاصيله داخل هذه البطاقة.',
    bordered: true,
    size: 'default',
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'عنوان البطاقة',
    },
    children: {
      control: 'text',
      description: 'محتوى البطاقة',
    },
    bordered: {
      control: 'boolean',
      description: 'إظهار حدود البطاقة',
    },
    size: {
      control: 'select',
      options: ['default', 'small'],
      description: 'حجم البطاقة',
    },
  },
} satisfies Meta<typeof AppCard>

export default meta

type Story = StoryObj<typeof meta>

// البطاقة الأساسية مع خصائص قابلة للتعديل
export const البطاقة: Story = {}

// مقارنة أحجام البطاقات
export const أحجام_البطاقات: Story = {
  render: () => (
    <div dir="rtl" style={{
      display: 'grid',
      gap: 16,
      maxWidth: 500,
    }}>
      <AppCard title="بطاقة بالحجم الافتراضي">
        محتوى البطاقة بالحجم الافتراضي.
      </AppCard>

      <AppCard title="بطاقة صغيرة" size="small">
        محتوى البطاقة بالحجم الصغير.
      </AppCard>
    </div>
  ),
}

// أمثلة قريبة من استخدام النظام
export const أمثلة_من_النظام: Story = {
  render: () => (
    <div dir="rtl" style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: 16,
    }}>
      <AppCard title="إجمالي الفواتير">
        <div style={{ fontSize: 28, fontWeight: 700, color: '#2563EB' }}>
          125
        </div>
        <div style={{ color: '#64748B' }}>فاتورة مسجلة</div>
      </AppCard>

      <AppCard title="إجمالي العملاء">
        <div style={{ fontSize: 28, fontWeight: 700 }}>
          48
        </div>
        <div style={{ color: '#64748B' }}>عميل مسجل</div>
      </AppCard>
    </div>
  ),
}
