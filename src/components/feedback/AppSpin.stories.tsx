// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppSpin from './AppSpin'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Feedback/AppSpin',
  component: AppSpin,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      description: 'حجم مؤشر التحميل',
    },
    spinning: {
      control: 'boolean',
      description: 'حالة التحميل',
    },
  },
} satisfies Meta<typeof AppSpin>

export default meta

type Story = StoryObj<typeof meta>

// مؤشر تحميل منفرد
export const Default: Story = {}

// تحميل يغلّف محتوى مع وصف
export const WithContent: Story = {
  render: () => (
    <AppSpin description="جارٍ تحميل الفواتير">
      <div style={{ padding: 24 }}>قائمة الفواتير</div>
    </AppSpin>
  ),
}

// أحجام المؤشر معًا
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <AppSpin size="small" />
      <AppSpin size="medium" />
      <AppSpin size="large" />
    </div>
  ),
}
