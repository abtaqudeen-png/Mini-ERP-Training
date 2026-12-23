// معاينة فاتورة المبيعات SALES-INVOICE-001 قبل الإصدار وبعده
//
// مقاسان: A4 للفاتورة الضريبية وإيصال حراري 80مم للمبسطة، وطباعة
// عبر نافذة طباعة النظام بأنماط CSS. رمز QR المعروض تجريبي فقط
// (نمط مرسوم محليًا لا رمز حقيقي) مع تنبيه صريح بعدم امتثاله
// لمتطلبات زاتكا؛ الامتثال والطباعة الصامتة تكامل مستقبلي.

import { useState } from 'react'
import { PrinterOutlined } from '@ant-design/icons'

import AppModal from '../../components/feedback/AppModal'
import AppRadio from '../../components/forms/AppRadio'
import AppButton from '../../components/ui/AppButton'
import { useSettings } from '../settings/useSettings'
import { formatHalalas } from './invoiceCalculations'
import { INVOICE_TYPE_LABELS } from './invoiceTypeRules'
import { PAYMENT_METHOD_LABELS } from './mockSalesInvoiceService'
import type { SalesInvoice } from './mockSalesInvoiceService'

export type PreviewSize = 'a4' | 'receipt-80'

interface InvoicePreviewModalProps {
  open: boolean
  invoice: SalesInvoice | null
  onClose: () => void
}

// نمط مربعات تجريبي يشبه رمز QR شكليًا فقط، مشتق من بيانات الفاتورة
function ExperimentalQrPattern({ seed }: { seed: string }) {
  const size = 21
  let hash = 0
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0
  }
  const cells: boolean[] = []
  let state = hash || 1
  for (let index = 0; index < size * size; index += 1) {
    state = (state * 1103515245 + 12345) >>> 0
    cells.push(((state >> 16) & 1) === 1)
  }
  const finder = (x: number, y: number) => {
    const inBox = (bx: number, by: number) =>
      x >= bx && x < bx + 7 && y >= by && y < by + 7
    if (!inBox(0, 0) && !inBox(size - 7, 0) && !inBox(0, size - 7)) {
      return null
    }
    const lx = x >= size - 7 ? x - (size - 7) : x
    const ly = y >= size - 7 ? y - (size - 7) : y
    return (
      lx === 0 || lx === 6 || ly === 0 || ly === 6 ||
      (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)
    )
  }
  return (
    <svg
      className="invoice-qr-pattern"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="رمز QR تجريبي غير معتمد"
    >
      <rect width={size} height={size} fill="#fff" />
      {cells.map((filled, index) => {
        const x = index % size
        const y = Math.floor(index / size)
        const finderCell = finder(x, y)
        const show = finderCell ?? filled
        return show ? (
          <rect key={index} x={x} y={y} width={1} height={1} fill="#111" />
        ) : null
      })}
    </svg>
  )
}

function InvoicePreviewModal({
  open,
  invoice,
  onClose,
}: InvoicePreviewModalProps) {
  const [size, setSize] = useState<PreviewSize>('a4')
  const settings = useSettings()
  const seller = {
    name: settings.sellerName,
    vatNumber: settings.sellerVatNumber,
    commercialRegister: settings.commercialRegister,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
  }

  return (
    <AppModal
      open={open}
      onCancel={onClose}
      title="معاينة الفاتورة"
      width={size === 'a4' ? 720 : 420}
      footer={[
        <AppButton key="close" onClick={onClose}>
          إغلاق
        </AppButton>,
        <AppButton
          key="print"
          type="primary"
          icon={<PrinterOutlined />}
          onClick={() => window.print()}
        >
          طباعة
        </AppButton>,
      ]}
    >
      <div className="invoice-preview-toolbar">
        <AppRadio.Group
          aria-label="مقاس المعاينة والطباعة"
          value={size}
          onChange={(event) => setSize(event.target.value as PreviewSize)}
          options={[
            { label: 'A4', value: 'a4' },
            { label: 'إيصال 80مم', value: 'receipt-80' },
          ]}
          optionType="button"
        />
      </div>

      {invoice && (
        <div
          className={`invoice-print-area invoice-print-${size}`}
          data-testid="invoice-preview"
        >
          <div className="invoice-preview-seller">
            <strong>{seller.name}</strong>
            <span>الرقم الضريبي: {seller.vatNumber}</span>
            {seller.commercialRegister && (
              <span>السجل التجاري: {seller.commercialRegister}</span>
            )}
            <span>{seller.address}</span>
            {seller.phone && <span>الهاتف: {seller.phone}</span>}
            {seller.email && <span>البريد: {seller.email}</span>}
          </div>

          <h3 className="invoice-preview-title">
            {invoice.type
              ? INVOICE_TYPE_LABELS[invoice.type]
              : 'فاتورة مبيعات — يتطلب مراجعة المستخدم'}
          </h3>

          <div className="invoice-preview-meta">
            <span>
              الرقم: {invoice.number ?? 'مسودة — لم تُصدر بعد'}
            </span>
            {invoice.status === 'cancelled' && (
              <span>
                الحالة: ملغاة
                {invoice.cancelReason
                  ? ` — السبب: ${invoice.cancelReason}`
                  : ''}
              </span>
            )}
            <span>
              التاريخ والوقت:{' '}
              {invoice.input.issueDate.toLocaleString('ar-SA-u-nu-latn')}
            </span>
            <span>العميل: {invoice.input.customerName}</span>
            {invoice.input.buyerVatNumber && (
              <span>رقم العميل الضريبي: {invoice.input.buyerVatNumber}</span>
            )}
            {invoice.input.dueDate && (
              <span>
                تاريخ الاستحقاق:{' '}
                {invoice.input.dueDate.toLocaleDateString('ar-SA-u-nu-latn')}
              </span>
            )}
          </div>

          <table className="invoice-preview-lines">
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>الخصم</th>
                <th>الخاضع</th>
                <th>الضريبة</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {invoice.input.lines.map((line, index) => {
                const calculated = invoice.totals.lines[index]
                return (
                  <tr key={`${line.productId}-${index}`}>
                    <td>
                      {line.productName}
                      <small> ({line.productCode})</small>
                    </td>
                    <td>{line.quantity}</td>
                    <td>{formatHalalas(line.unitPriceHalalas)}</td>
                    <td>
                      {formatHalalas(
                        calculated.lineDiscountHalalas +
                          calculated.invoiceDiscountShareHalalas,
                      )}
                    </td>
                    <td>{formatHalalas(calculated.taxableHalalas)}</td>
                    <td>{formatHalalas(calculated.vatHalalas)}</td>
                    <td>{formatHalalas(calculated.totalHalalas)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="invoice-preview-totals">
            <span>
              إجمالي الأصناف: {formatHalalas(invoice.totals.itemsTotalHalalas)}
            </span>
            <span>
              الخصومات: {formatHalalas(invoice.totals.totalDiscountHalalas)}
            </span>
            <span>
              الخاضع للضريبة:{' '}
              {formatHalalas(invoice.totals.taxableTotalHalalas)}
            </span>
            <span>
              ضريبة القيمة المضافة ({invoice.vatRatePercent}٪):{' '}
              {formatHalalas(invoice.totals.vatTotalHalalas)}
            </span>
            <strong>
              صافي الفاتورة: {formatHalalas(invoice.totals.netHalalas)}
            </strong>
            <span>
              طريقة الدفع: {PAYMENT_METHOD_LABELS[invoice.input.paymentMethod]}
            </span>
            <span>
              المدفوع فعليًا: {formatHalalas(invoice.payment.paidActualHalalas)}
            </span>
            {invoice.payment.remainingHalalas > 0 && (
              <span>
                المتبقي: {formatHalalas(invoice.payment.remainingHalalas)}
              </span>
            )}
            {invoice.payment.changeHalalas > 0 && (
              <span>
                الباقي للعميل: {formatHalalas(invoice.payment.changeHalalas)}
              </span>
            )}
            {invoice.input.notes && <span>ملاحظات: {invoice.input.notes}</span>}
          </div>

          <div className="invoice-preview-qr">
            <ExperimentalQrPattern
              seed={`${seller.vatNumber}|${invoice.number ?? 'draft'}|${invoice.totals.netHalalas}|${invoice.totals.vatTotalHalalas}`}
            />
            <p>رمز تجريبي — غير معتمد ولا يمتثل لمتطلبات زاتكا</p>
          </div>
        </div>
      )}
    </AppModal>
  )
}

export default InvoicePreviewModal
