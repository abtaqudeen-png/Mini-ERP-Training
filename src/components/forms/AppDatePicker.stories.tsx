// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppDatePicker from './AppDatePicker'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Forms/AppDatePicker',
  component: AppDatePicker,
  tags: ['autodocs'],
  argTypes: {
    placeholder: {
      control: 'text',
      description: 'النص الذي يظهر قبل اختيار التاريخ',
    },
    disabled: {
      control: 'boolean',
      description: 'تعطيل منتقي التاريخ',
    },
    allowClear: {
      control: 'boolean',
      description: 'السماح بمسح التاريخ المختار',
    },
  },
  args: {
    placeholder: 'اختر تاريخ الإصدار',
    style: { width: 240 },
  },
} satisfies Meta<typeof AppDatePicker>

export default meta

type Story = StoryObj<typeof meta>

// الحالة الافتراضية
export const Default: Story = {}

// منتقي معطل
export const Disabled: Story = {
  args: { disabled: true },
}
