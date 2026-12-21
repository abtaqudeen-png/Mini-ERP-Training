// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppTextArea from './AppTextArea'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Forms/AppTextArea',
  component: AppTextArea,
  tags: ['autodocs'],
  argTypes: {
    placeholder: {
      control: 'text',
      description: 'النص الذي يظهر قبل الكتابة',
    },
    disabled: {
      control: 'boolean',
      description: 'تعطيل حقل الملاحظات',
    },
    showCount: {
      control: 'boolean',
      description: 'إظهار عدّاد الأحرف',
    },
  },
  args: {
    placeholder: 'أدخل ملاحظات الفاتورة',
    style: { width: 360 },
  },
} satisfies Meta<typeof AppTextArea>

export default meta

type Story = StoryObj<typeof meta>

// الحالة الافتراضية، يتمدد الحقل مع الكتابة
export const Default: Story = {}

// مع عدّاد أحرف وحد أقصى
export const WithCount: Story = {
  args: { showCount: true, maxLength: 200 },
}

// حقل معطل
export const Disabled: Story = {
  args: { disabled: true },
}
