// نافذة عرض تفاصيل المنتج
import AppModal from '../../components/feedback/AppModal'
import AppButton from '../../components/ui/AppButton'
import {
  PRODUCT_STATUS_LABELS,
  STOCK_STATE_LABELS,
  stockStateOf,
} from './mockProductsService'
import type { Product } from './mockProductsService'
import ProductStatusTag from './ProductStatusTag'

interface ProductDetailsModalProps {
  product: Product | null
  onClose: () => void
  onEdit: (product: Product) => void
}

const currencyFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn', {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function ProductDetailsModal({
  product,
  onClose,
  onEdit,
}: ProductDetailsModalProps) {
  return (
    <AppModal
      open={product !== null}
      title={product ? `تفاصيل المنتج — ${product.name}` : 'تفاصيل المنتج'}
      onCancel={onClose}
      width={560}
      footer={
        product
          ? [
              <AppButton key="close" onClick={onClose}>
                إغلاق
              </AppButton>,
              <AppButton
                key="edit"
                type="primary"
                onClick={() => onEdit(product)}
              >
                تعديل البيانات
              </AppButton>,
            ]
          : null
      }
    >
      {product && (
        <dl className="product-details">
          <div>
            <dt>رمز المنتج</dt>
            <dd dir="ltr" className="product-details-ltr">
              {product.code}
            </dd>
          </div>
          <div>
            <dt>الاسم</dt>
            <dd>{product.name}</dd>
          </div>
          <div>
            <dt>التصنيف</dt>
            <dd>{product.category}</dd>
          </div>
          <div>
            <dt>حالة المنتج</dt>
            <dd>
              <ProductStatusTag product={product} />{' '}
              <span className="product-details-note">
                ({PRODUCT_STATUS_LABELS[product.status]} —{' '}
                {STOCK_STATE_LABELS[stockStateOf(product)]})
              </span>
            </dd>
          </div>
          <div>
            <dt>سعر البيع</dt>
            <dd>{currencyFormatter.format(product.salePrice)}</dd>
          </div>
          <div>
            <dt>تكلفة الشراء</dt>
            <dd>{currencyFormatter.format(product.purchaseCost)}</dd>
          </div>
          <div>
            <dt>هامش الربح للوحدة</dt>
            <dd>
              {currencyFormatter.format(
                product.salePrice - product.purchaseCost,
              )}
            </dd>
          </div>
          <div>
            <dt>الكمية المتاحة</dt>
            <dd>{product.quantity}</dd>
          </div>
          <div>
            <dt>قيمة المخزون بالتكلفة</dt>
            <dd>
              {currencyFormatter.format(
                product.quantity * product.purchaseCost,
              )}
            </dd>
          </div>
          <div>
            <dt>تاريخ الإضافة</dt>
            <dd>{dateFormatter.format(product.createdAt)}</dd>
          </div>
          <div>
            <dt>آخر تعديل</dt>
            <dd>{dateFormatter.format(product.updatedAt)}</dd>
          </div>
        </dl>
      )}
    </AppModal>
  )
}

export default ProductDetailsModal
