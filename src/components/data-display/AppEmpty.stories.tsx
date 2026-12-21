// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكونات التي نريد توثيقها وعرضها
import AppEmpty from './AppEmpty'
import AppButton from '../ui/AppButton'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'DataDisplay/AppEmpty',
  component: AppEmpty,
  tags: ['autodocs'],
  argTypes: {
    description: {
      control: 'text',
      description: 'نص رسالة الفراغ',
    },
  },
} satisfies Meta<typeof AppEmpty>

export default meta

type Story = StoryObj<typeof meta>

// رسالة الفراغ الافتراضية
export const Default: Story = {}

// فراغ مع زر إجراء لإنشاء أول فاتورة
export const WithAction: Story = {
  render: () => (
    <AppEmpty description="لا توجد فواتير بعد">
      <AppButton type="primary">إنشاء فاتورة</AppButton>
    </AppEmpty>
  ),
}
