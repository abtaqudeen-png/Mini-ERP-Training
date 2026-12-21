// أدوات تعريف قصص Storybook
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكون الذي نريد توثيقه وعرضه
import AppRadio from './AppRadio'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Forms/AppRadio',
  component: AppRadio,
  tags: ['autodocs'],
  args: {
    children: 'نقدًا',
    value: 'cash',
  },
} satisfies Meta<typeof AppRadio>

export default meta

type Story = StoryObj<typeof meta>

// زر اختيار منفرد
export const Default: Story = {}

// مجموعة طرق دفع بخيارات جاهزة
export const PaymentMethods: Story = {
  render: () => (
    <AppRadio.Group
      defaultValue="cash"
      options={[
        { label: 'نقدًا', value: 'cash' },
        { label: 'تحويل بنكي', value: 'transfer' },
        { label: 'آجل', value: 'credit' },
      ]}
    />
  ),
}

// مجموعة عمودية بعناصر AppRadio
export const VerticalGroup: Story = {
  render: () => (
    <AppRadio.Group
      defaultValue="retail"
      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
    >
      <AppRadio value="retail">تجزئة</AppRadio>
      <AppRadio value="wholesale">جملة</AppRadio>
    </AppRadio.Group>
  ),
}

// مجموعة معطلة
export const Disabled: Story = {
  render: () => (
    <AppRadio.Group
      disabled
      defaultValue="cash"
      options={[
        { label: 'نقدًا', value: 'cash' },
        { label: 'تحويل بنكي', value: 'transfer' },
      ]}
    />
  ),
}
