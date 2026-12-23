// نافذة عرض تفاصيل العميل
import AppModal from '../../components/feedback/AppModal'
import AppTag from '../../components/data-display/AppTag'
import AppButton from '../../components/ui/AppButton'
import { CUSTOMER_TYPE_LABELS } from './mockCustomersService'
import type { Customer } from './mockCustomersService'

interface CustomerDetailsModalProps {
  customer: Customer | null
  onClose: () => void
  onEdit: (customer: Customer) => void
}

const dateFormatter = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function CustomerDetailsModal({
  customer,
  onClose,
  onEdit,
}: CustomerDetailsModalProps) {
  return (
    <AppModal
      open={customer !== null}
      title={customer ? `تفاصيل العميل — ${customer.name}` : 'تفاصيل العميل'}
      onCancel={onClose}
      width={560}
      footer={
        customer
          ? [
              <AppButton key="close" onClick={onClose}>
                إغلاق
              </AppButton>,
              <AppButton
                key="edit"
                type="primary"
                onClick={() => onEdit(customer)}
              >
                تعديل البيانات
              </AppButton>,
            ]
          : null
      }
    >
      {customer && (
        <dl className="customer-details">
          <div>
            <dt>رمز العميل</dt>
            <dd>{customer.code}</dd>
          </div>
          <div>
            <dt>الاسم</dt>
            <dd>{customer.name}</dd>
          </div>
          <div>
            <dt>النوع</dt>
            <dd>
              <AppTag
                color={
                  customer.type === 'organization' ? 'blue' : 'green'
                }
              >
                {CUSTOMER_TYPE_LABELS[customer.type]}
              </AppTag>
            </dd>
          </div>
          <div>
            <dt>رقم الهاتف</dt>
            <dd dir="ltr" className="customer-details-ltr">
              {customer.phone}
            </dd>
          </div>
          <div>
            <dt>البريد الإلكتروني</dt>
            <dd dir="ltr" className="customer-details-ltr">
              {customer.email}
            </dd>
          </div>
          <div className="customer-details-wide">
            <dt>العنوان</dt>
            <dd>{customer.address}</dd>
          </div>
          <div className="customer-details-wide">
            <dt>الملاحظات</dt>
            <dd>{customer.notes || 'لا توجد ملاحظات'}</dd>
          </div>
          <div>
            <dt>تاريخ الإضافة</dt>
            <dd>{dateFormatter.format(customer.createdAt)}</dd>
          </div>
          <div>
            <dt>آخر تعديل</dt>
            <dd>{dateFormatter.format(customer.updatedAt)}</dd>
          </div>
        </dl>
      )}
    </AppModal>
  )
}

export default CustomerDetailsModal
