// أدوات تعريف قصص Storybook وحالة الفتح والإغلاق
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

// المكونات التي نريد توثيقها وعرضها
import AppModal from './AppModal'
import AppButton from '../ui/AppButton'

// إعدادات المكون داخل Storybook
const meta = {
  title: 'Feedback/AppModal',
  component: AppModal,
  tags: ['autodocs'],
} satisfies Meta<typeof AppModal>

export default meta

type Story = StoryObj<typeof meta>

// نافذة تأكيد حذف تُفتح بزر وتُغلق بالتأكيد أو الإلغاء
export const ConfirmDelete: Story = {
  render: function ConfirmDeleteStory() {
    const [open, setOpen] = useState(false)

    return (
      <>
        <AppButton danger onClick={() => setOpen(true)}>
          حذف الفاتورة
        </AppButton>
        <AppModal
          open={open}
          title="تأكيد الحذف"
          okText="حذف"
          okButtonProps={{ danger: true }}
          onOk={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        >
          هل تريد حذف هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء.
        </AppModal>
      </>
    )
  },
}
