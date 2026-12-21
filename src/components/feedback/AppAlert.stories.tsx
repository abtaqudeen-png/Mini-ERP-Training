// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppAlert from './AppAlert'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Feedback/AppAlert',
  component: AppAlert,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['success', 'info', 'warning', 'error'],
      description: 'نوع التنبيه',
    },
    message: {
      control: 'text',
      description: 'عنوان التنبيه',
    },
    closable: {
      control: 'boolean',
      description: 'إمكان إغلاق التنبيه',
    },
  },
  args: {
    type: 'success',
    message: 'تم حفظ الفاتورة',
    style: { maxWidth: 480 },
  },
} satisfies Meta<typeof AppAlert>

export default meta

type Story = StoryObj<typeof meta>

// تنبيه نجاح افتراضي
export const Default: Story = {}

// أنواع التنبيهات الأربعة معًا
export const AllTypes: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxWidth: 480,
      }}
    >
      <AppAlert type="success" message="تم حفظ الفاتورة بنجاح" />
      <AppAlert type="info" message="توجد فواتير مستحقة هذا الأسبوع" />
      <AppAlert type="warning" message="اقترب موعد استحقاق الفاتورة" />
      <AppAlert
        type="error"
        message="تعذر حفظ الفاتورة"
        description="تحقق من البيانات ثم حاول مرة أخرى"
      />
    </div>
  ),
}

// تنبيه قابل للإغلاق
export const Closable: Story = {
  args: { type: 'info', message: 'يمكنك إغلاق هذا التنبيه', closable: true },
}
