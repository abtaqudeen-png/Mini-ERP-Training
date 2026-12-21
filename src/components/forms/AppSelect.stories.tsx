
// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppSelect from './AppSelect'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Forms/AppSelect',
  component: AppSelect,

  // عرض خصائص المكون في لوحة التحكم
  tags: ['autodocs'],

  argTypes: {
    placeholder: {
      control: 'text',
      description: 'النص الذي يظهر قبل اختيار أي عنصر',
    },
    disabled: {
      control: 'boolean',
      description: 'تعطيل القائمة المنسدلة',
    },
    allowClear: {
      control: 'boolean',
      description: 'السماح بمسح الاختيار',
    },
  },

  args: {
    placeholder: 'اختر العميل',
    allowClear: true,
    style: { width: 240 },
  },
} satisfies Meta<typeof AppSelect>

export default meta

type Story = StoryObj<typeof meta>

// الحالة الافتراضية للقائمة
export const Default: Story = {}

// قائمة تحتوي على عملاء
export const WithCustomers: Story = {
  args: {
    options: [
      { label: 'أحمد محمد', value: 'ahmed' },
      { label: 'محمد علي', value: 'mohamed' },
      { label: 'خالد عبدالله', value: 'khaled' },
    ],
  },
}

// قائمة مع قيمة محددة مسبقًا
export const WithSelectedValue: Story = {
  args: {
    options: [
      { label: 'أحمد محمد', value: 'ahmed' },
      { label: 'محمد علي', value: 'mohamed' },
    ],
    defaultValue: 'ahmed',
  },
}

// قائمة معطلة
export const Disabled: Story = {
  args: {
    disabled: true,
    options: [
      { label: 'أحمد محمد', value: 'ahmed' },
      { label: 'محمد علي', value: 'mohamed' },
    ],
  },
}
