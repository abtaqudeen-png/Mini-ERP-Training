// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppCheckbox from './AppCheckbox'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Forms/AppCheckbox',
  component: AppCheckbox,
  tags: ['autodocs'],
  argTypes: {
    disabled: {
      control: 'boolean',
      description: 'تعطيل مربع الاختيار',
    },
    defaultChecked: {
      control: 'boolean',
      description: 'الحالة الابتدائية محددة',
    },
  },
  args: {
    children: 'شامل الضريبة',
  },
} satisfies Meta<typeof AppCheckbox>

export default meta

type Story = StoryObj<typeof meta>

// الحالة الافتراضية
export const Default: Story = {}

// محدد ابتدائيًا
export const Checked: Story = {
  args: { defaultChecked: true },
}

// معطل
export const Disabled: Story = {
  args: { disabled: true },
}

// عدة خيارات مستقلة معًا
export const MultipleOptions: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <AppCheckbox defaultChecked>عميل مفعّل</AppCheckbox>
      <AppCheckbox>شامل الضريبة</AppCheckbox>
      <AppCheckbox disabled>خيار معطل</AppCheckbox>
    </div>
  ),
}
