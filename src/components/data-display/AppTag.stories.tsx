// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppTag from './AppTag'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'DataDisplay/AppTag',
  component: AppTag,
  tags: ['autodocs'],
  argTypes: {
    color: {
      control: 'select',
      options: ['success', 'warning', 'error', 'processing', 'default'],
      description: 'لون الوسم بحسب الحالة',
    },
    closable: {
      control: 'boolean',
      description: 'إمكان إغلاق الوسم',
    },
  },
  args: {
    children: 'مدفوعة',
    color: 'success',
  },
} satisfies Meta<typeof AppTag>

export default meta

type Story = StoryObj<typeof meta>

// وسم حالة افتراضي
export const Default: Story = {}

// حالات الفاتورة معًا
export const InvoiceStatuses: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <AppTag color="success">مدفوعة</AppTag>
      <AppTag color="warning">معلقة</AppTag>
      <AppTag color="error">ملغاة</AppTag>
      <AppTag color="processing">قيد المعالجة</AppTag>
      <AppTag>مسودة</AppTag>
    </div>
  ),
}

// وسم قابل للإغلاق
export const Closable: Story = {
  args: { children: 'فلتر نشط', color: 'processing', closable: true },
}
