// شاشة قائمة الفواتير INVOICES-LIST-001
//
// مرتبطة بخدمة إدارة الفواتير الحالية: عرض وبحث وتصفية وتفاصيل
// ومعاينة وطباعة وإلغاء صادرة بسبب موثق. الصادرة لا تُعدَّل ولا
// تُحذف، والمسودة تُحذف مباشرة، والملغاة تبقى برقمها المحجوز
// وسبب إلغائها. البيانات في ذاكرة الجلسة كما في خدمة الفواتير.
import { useEffect, useMemo, useState } from 'react'
import {
  DeleteOutlined,
  EyeOutlined,
  FileAddOutlined,
  PrinterOutlined,
  SearchOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router'

import AppEmpty from '../../components/data-display/AppEmpty'
import AppTable from '../../components/data-display/AppTable'
import type { AppTableColumns } from '../../components/data-display/AppTable'
import AppTag from '../../components/data-display/AppTag'
import AppAlert from '../../components/feedback/AppAlert'
import AppModal from '../../components/feedback/AppModal'
import AppSpin from '../../components/feedback/AppSpin'
import AppInput from '../../components/forms/AppInput'
import AppSelect from '../../components/forms/AppSelect'
import AppTextArea from '../../components/forms/AppTextArea'
import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'
import { formatHalalas } from '../sales-invoice/invoiceCalculations'
import { INVOICE_TYPE_LABELS } from '../sales-invoice/invoiceTypeRules'
import InvoicePreviewModal from '../sales-invoice/InvoicePreviewModal'
import {
  INVOICE_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  mockSalesInvoiceService,
} from '../sales-invoice/mockSalesInvoiceService'
import type {
  InvoiceStatus,
  PaymentStatus,
  SalesInvoice,
  SalesInvoiceService,
} from '../sales-invoice/mockSalesInvoiceService'
import './InvoicesListPage.css'

interface InvoicesListPageProps {
  service?: SalesInvoiceService
}

type StatusFilter = InvoiceStatus | 'all'
type PaymentFilter = PaymentStatus | 'all' | 'none'

const PAGE_SIZE = 8
const dateFormatter = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'default',
  issued: 'green',
  cancelled: 'red',
}
const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  unpaid: 'red',
  'partially-paid': 'orange',
  paid: 'green',
}

function invoiceDate(invoice: SalesInvoice): Date {
  return invoice.input.issueDate
}

function InvoicesListPage({ service = mockSalesInvoiceService }: InvoicesListPageProps) {
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState<SalesInvoice[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [loadNonce, setLoadNonce] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [details, setDetails] = useState<SalesInvoice | null>(null)
  const [preview, setPreview] = useState<SalesInvoice | null>(null)
  const [cancelTarget, setCancelTarget] = useState<SalesInvoice | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<SalesInvoice | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const isLoading = invoices === null && !loadError

  useEffect(() => {
    let cancelled = false
    service
      .listInvoices()
      .then((loaded) => {
        if (!cancelled) {
          setInvoices(
            [...loaded].sort(
              (a, b) => invoiceDate(b).getTime() - invoiceDate(a).getTime(),
            ),
          )
          setLoadError(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [service, loadNonce])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null
    const to = dateTo ? new Date(`${dateTo}T23:59:59`) : null
    return (invoices ?? []).filter((invoice) => {
      if (statusFilter !== 'all' && invoice.status !== statusFilter) return false
      if (paymentFilter === 'none' && invoice.paymentStatus !== null) return false
      if (
        paymentFilter !== 'all' &&
        paymentFilter !== 'none' &&
        invoice.paymentStatus !== paymentFilter
      )
        return false
      const date = invoiceDate(invoice)
      if (from && date < from) return false
      if (to && date > to) return false
      if (!query) return true
      return [invoice.number ?? 'مسودة', invoice.input.customerName]
        .join(' ')
        .toLowerCase()
        .includes(query)
    })
  }, [invoices, search, statusFilter, paymentFilter, dateFrom, dateTo])

  const summary = useMemo(() => {
    const issued = (invoices ?? []).filter((i) => i.status === 'issued')
    return {
      total: (invoices ?? []).length,
      issuedCount: issued.length,
      drafts: (invoices ?? []).filter((i) => i.status === 'draft').length,
      cancelled: (invoices ?? []).filter((i) => i.status === 'cancelled').length,
      issuedNet: issued.reduce((sum, i) => sum + i.totals.netHalalas, 0),
      remaining: issued.reduce((sum, i) => sum + i.payment.remainingHalalas, 0),
    }
  }, [invoices])

  const resetPage = () => setCurrentPage(1)
  const hasActiveFilter =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    paymentFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== ''
  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setPaymentFilter('all')
    setDateFrom('')
    setDateTo('')
    resetPage()
  }

  const replaceInvoice = (updated: SalesInvoice) =>
    setInvoices((previous) =>
      (previous ?? []).map((i) => (i.id === updated.id ? updated : i)),
    )

  const handleCancel = async () => {
    if (!cancelTarget) return
    if (!cancelReason.trim()) {
      setCancelError('إلغاء فاتورة مصدرة يتطلب سببًا موثقًا.')
      return
    }
    setCancelling(true)
    setCancelError(null)
    try {
      const cancelled = await service.cancelInvoice(
        cancelTarget.id,
        cancelReason.trim(),
      )
      replaceInvoice(cancelled)
      setDetails((current) =>
        current?.id === cancelled.id ? cancelled : current,
      )
      setSuccessMessage(
        `تم إلغاء الفاتورة ${cancelled.number ?? ''} وإرجاع كمياتها إلى المخزون مرة واحدة، ويبقى رقمها محجوزًا.`,
      )
      setCancelTarget(null)
      setCancelReason('')
    } catch (error) {
      setCancelError(
        error instanceof Error ? error.message : 'تعذر إلغاء الفاتورة.',
      )
    } finally {
      setCancelling(false)
    }
  }

  const handleDeleteDraft = async () => {
    if (!deleteTarget) return
    try {
      await service.deleteDraft(deleteTarget.id)
      setInvoices((previous) =>
        (previous ?? []).filter((i) => i.id !== deleteTarget.id),
      )
      setSuccessMessage('تم حذف المسودة نهائيًا، دون أي أثر على المخزون.')
      setDeleteTarget(null)
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'تعذر حذف المسودة.',
      )
      setDeleteTarget(null)
    }
  }

  const columns: AppTableColumns<SalesInvoice> = [
    {
      title: 'رقم الفاتورة',
      key: 'number',
      width: 108,
      sorter: (a, b) => (a.number ?? '').localeCompare(b.number ?? ''),
      render: (_v, invoice) => (
        <span dir="ltr" className="invoice-number">
          {invoice.number ?? 'مسودة'}
        </span>
      ),
    },
    {
      title: 'العميل',
      key: 'customer',
      width: 92,
      ellipsis: true,
      sorter: (a, b) =>
        a.input.customerName.localeCompare(b.input.customerName, 'ar'),
      render: (_v, invoice) => invoice.input.customerName,
    },
    {
      title: 'التاريخ',
      key: 'date',
      width: 84,
      sorter: (a, b) => invoiceDate(a).getTime() - invoiceDate(b).getTime(),
      defaultSortOrder: 'descend',
      render: (_v, invoice) => dateFormatter.format(invoiceDate(invoice)),
    },
    {
      title: 'المبالغ (إجمالي/مدفوع/متبقي)',
      key: 'amounts',
      width: 150,
      sorter: (a, b) => a.totals.netHalalas - b.totals.netHalalas,
      render: (_v, invoice) => (
        <span className="invoice-amounts">
          <strong>{formatHalalas(invoice.totals.netHalalas)}</strong>
          <span>
            مدفوع:{' '}
            {invoice.status === 'draft'
              ? '—'
              : formatHalalas(invoice.payment.paidActualHalalas)}
          </span>
          <span>
            متبقي:{' '}
            {invoice.status === 'draft'
              ? '—'
              : formatHalalas(invoice.payment.remainingHalalas)}
          </span>
        </span>
      ),
    },
    {
      title: 'الحالة والسداد',
      key: 'statuses',
      width: 104,
      render: (_v, invoice) => (
        <span className="invoice-statuses">
          <AppTag color={STATUS_COLORS[invoice.status]}>
            {INVOICE_STATUS_LABELS[invoice.status]}
          </AppTag>
          {invoice.paymentStatus && (
            <AppTag color={PAYMENT_COLORS[invoice.paymentStatus]}>
              {PAYMENT_STATUS_LABELS[invoice.paymentStatus]}
            </AppTag>
          )}
        </span>
      ),
    },
    {
      title: 'إجراءات',
      key: 'actions',
      width: 112,
      fixed: 'right',
      render: (_v, invoice) => (
        <span className="invoice-actions">
          <AppButton
            type="text"
            icon={<EyeOutlined aria-hidden />}
            aria-label={`عرض تفاصيل الفاتورة ${invoice.number ?? 'المسودة'}`}
            onClick={() => setDetails(invoice)}
          />
          <AppButton
            type="text"
            icon={<PrinterOutlined aria-hidden />}
            aria-label={`معاينة وطباعة الفاتورة ${invoice.number ?? 'المسودة'}`}
            onClick={() => setPreview(invoice)}
          />
          {invoice.status === 'issued' && (
            <AppButton
              type="text"
              danger
              icon={<StopOutlined aria-hidden />}
              aria-label={`إلغاء الفاتورة ${invoice.number ?? ''}`}
              onClick={() => {
                setCancelTarget(invoice)
                setCancelReason('')
                setCancelError(null)
              }}
            />
          )}
          {invoice.status === 'draft' && (
            <AppButton
              type="text"
              danger
              icon={<DeleteOutlined aria-hidden />}
              aria-label="حذف المسودة"
              onClick={() => setDeleteTarget(invoice)}
            />
          )}
        </span>
      ),
    },
  ]

  return (
    <div className="invoices-page">
      <header className="invoices-header">
        <div>
          <h1 className="invoices-title">قائمة الفواتير</h1>
          <p className="invoices-subtitle">
            فواتير جلسة التشغيل الحالية: مسودات وصادرة وملغاة، الصادرة
            لا تُعدَّل ولا تُحذف.
          </p>
        </div>
        <AppButton
          type="primary"
          icon={<FileAddOutlined aria-hidden />}
          onClick={() => navigate('/sales-invoice')}
        >
          فاتورة مبيعات جديدة
        </AppButton>
      </header>

      {successMessage && (
        <AppAlert
          type="success"
          title={successMessage}
          role="status"
          closable
          onClose={() => setSuccessMessage(null)}
        />
      )}
      {actionError && (
        <AppAlert
          type="error"
          title={actionError}
          role="alert"
          closable
          onClose={() => setActionError(null)}
        />
      )}

      {invoices && invoices.length > 0 && (
        <div className="invoices-summary" aria-label="ملخص الفواتير">
          <span>الإجمالي: {summary.total}</span>
          <span>صادرة: {summary.issuedCount}</span>
          <span>مسودات: {summary.drafts}</span>
          <span>ملغاة: {summary.cancelled}</span>
          <span>صافي الصادرة: {formatHalalas(summary.issuedNet)}</span>
          <span>المتبقي: {formatHalalas(summary.remaining)}</span>
        </div>
      )}

      <AppCard className="invoices-card">
        <div className="invoices-toolbar">
          <div className="invoices-search">
            <label htmlFor="invoices-search">البحث برقم الفاتورة أو العميل</label>
            <AppInput
              id="invoices-search"
              placeholder="مثال: INV-2026-0001 أو اسم العميل"
              prefix={<SearchOutlined aria-hidden />}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                resetPage()
              }}
              allowClear
            />
          </div>
          <div className="invoices-filter">
            <label htmlFor="invoices-status-filter">حالة الفاتورة</label>
            <AppSelect
              id="invoices-status-filter"
              value={statusFilter}
              allowClear={false}
              options={[
                { value: 'all', label: 'جميع الحالات' },
                { value: 'draft', label: 'مسودة' },
                { value: 'issued', label: 'صادرة' },
                { value: 'cancelled', label: 'ملغاة' },
              ]}
              onChange={(value) => {
                setStatusFilter(value as StatusFilter)
                resetPage()
              }}
            />
          </div>
          <div className="invoices-filter">
            <label htmlFor="invoices-payment-filter">حالة السداد</label>
            <AppSelect
              id="invoices-payment-filter"
              value={paymentFilter}
              allowClear={false}
              options={[
                { value: 'all', label: 'جميع حالات السداد' },
                { value: 'paid', label: 'مدفوعة' },
                { value: 'partially-paid', label: 'مدفوعة جزئيًا' },
                { value: 'unpaid', label: 'غير مدفوعة' },
                { value: 'none', label: 'دون حالة سداد (مسودة)' },
              ]}
              onChange={(value) => {
                setPaymentFilter(value as PaymentFilter)
                resetPage()
              }}
            />
          </div>
          <div className="invoices-filter invoices-date">
            <label htmlFor="invoices-date-from">من تاريخ</label>
            <AppInput
              id="invoices-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value)
                resetPage()
              }}
            />
          </div>
          <div className="invoices-filter invoices-date">
            <label htmlFor="invoices-date-to">إلى تاريخ</label>
            <AppInput
              id="invoices-date-to"
              type="date"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value)
                resetPage()
              }}
            />
          </div>
          {hasActiveFilter && (
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          )}
        </div>

        {isLoading && (
          <div className="invoices-loading" role="status" aria-live="polite">
            <AppSpin size="large" />
            <p>جارٍ تحميل قائمة الفواتير…</p>
          </div>
        )}

        {loadError && (
          <AppAlert
            type="error"
            title="تعذر تحميل قائمة الفواتير"
            description="حدث خطأ أثناء جلب البيانات. حاول مرة أخرى."
            role="alert"
            action={
              <AppButton
                size="small"
                onClick={() => {
                  setLoadError(false)
                  setLoadNonce((nonce) => nonce + 1)
                }}
              >
                إعادة المحاولة
              </AppButton>
            }
          />
        )}

        {invoices && invoices.length === 0 && (
          <AppEmpty description="لا توجد فواتير بعد في جلسة التشغيل الحالية">
            <AppButton
              type="primary"
              icon={<FileAddOutlined aria-hidden />}
              onClick={() => navigate('/sales-invoice')}
            >
              إنشاء أول فاتورة مبيعات
            </AppButton>
          </AppEmpty>
        )}

        {invoices && invoices.length > 0 && filtered.length === 0 && (
          <AppEmpty description="لا توجد فواتير مطابقة للبحث أو الفلترة">
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          </AppEmpty>
        )}

        {invoices && filtered.length > 0 && (
          <AppTable<SalesInvoice>
            columns={columns}
            dataSource={filtered}
            pagination={{
              current: currentPage,
              pageSize: PAGE_SIZE,
              showSizeChanger: false,
              showTotal: (total) => `الإجمالي: ${total} فاتورة`,
              onChange: setCurrentPage,
            }}
            locale={{ emptyText: 'لا توجد بيانات' }}
            scroll={{ x: 650 }}
          />
        )}
      </AppCard>

      <AppModal
        open={details !== null}
        title={
          details
            ? `تفاصيل الفاتورة ${details.number ?? '— مسودة'}`
            : 'تفاصيل الفاتورة'
        }
        onCancel={() => setDetails(null)}
        footer={[
          <AppButton key="close" onClick={() => setDetails(null)}>
            إغلاق
          </AppButton>,
          <AppButton
            key="preview"
            type="primary"
            icon={<PrinterOutlined aria-hidden />}
            onClick={() => {
              setPreview(details)
              setDetails(null)
            }}
          >
            معاينة وطباعة
          </AppButton>,
        ]}
        width={640}
      >
        {details && (
          <div className="invoice-details">
            <dl className="invoice-details-grid">
              <div><dt>العميل</dt><dd>{details.input.customerName}</dd></div>
              <div><dt>التاريخ</dt><dd>{dateFormatter.format(invoiceDate(details))}</dd></div>
              <div>
                <dt>نوع الفاتورة</dt>
                <dd>
                  {details.type
                    ? INVOICE_TYPE_LABELS[details.type]
                    : 'يتطلب مراجعة المستخدم'}
                </dd>
              </div>
              <div>
                <dt>حالة الفاتورة</dt>
                <dd>{INVOICE_STATUS_LABELS[details.status]}</dd>
              </div>
              <div>
                <dt>حالة السداد</dt>
                <dd>
                  {details.paymentStatus
                    ? PAYMENT_STATUS_LABELS[details.paymentStatus]
                    : '—'}
                </dd>
              </div>
              <div>
                <dt>طريقة الدفع</dt>
                <dd>{PAYMENT_METHOD_LABELS[details.input.paymentMethod]}</dd>
              </div>
              {details.cancelReason && (
                <div className="invoice-details-wide">
                  <dt>سبب الإلغاء</dt>
                  <dd>{details.cancelReason}</dd>
                </div>
              )}
              {details.input.notes && (
                <div className="invoice-details-wide">
                  <dt>ملاحظات</dt>
                  <dd>{details.input.notes}</dd>
                </div>
              )}
            </dl>
            <table className="invoice-details-lines">
              <thead>
                <tr>
                  <th>الصنف</th><th>الكمية</th><th>السعر</th>
                  <th>الخصم</th><th>الضريبة</th><th>الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {details.input.lines.map((line, index) => {
                  const calculated = details.totals.lines[index]
                  return (
                    <tr key={`${line.productId}-${index}`}>
                      <td>{line.productName} ({line.productCode})</td>
                      <td>{line.quantity}</td>
                      <td>{formatHalalas(line.unitPriceHalalas)}</td>
                      <td>
                        {formatHalalas(
                          calculated.lineDiscountHalalas +
                            calculated.invoiceDiscountShareHalalas,
                        )}
                      </td>
                      <td>{formatHalalas(calculated.vatHalalas)}</td>
                      <td>{formatHalalas(calculated.totalHalalas)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <dl className="invoice-details-grid">
              <div><dt>إجمالي الأصناف</dt><dd>{formatHalalas(details.totals.itemsTotalHalalas)}</dd></div>
              <div><dt>الخصومات</dt><dd>{formatHalalas(details.totals.totalDiscountHalalas)}</dd></div>
              <div><dt>الخاضع للضريبة</dt><dd>{formatHalalas(details.totals.taxableTotalHalalas)}</dd></div>
              <div><dt>الضريبة ({details.vatRatePercent}٪)</dt><dd>{formatHalalas(details.totals.vatTotalHalalas)}</dd></div>
              <div><dt>صافي الفاتورة</dt><dd><strong>{formatHalalas(details.totals.netHalalas)}</strong></dd></div>
              <div><dt>المدفوع فعليًا</dt><dd>{formatHalalas(details.payment.paidActualHalalas)}</dd></div>
              <div><dt>المتبقي</dt><dd>{formatHalalas(details.payment.remainingHalalas)}</dd></div>
              {details.payment.changeHalalas > 0 && (
                <div><dt>الباقي للعميل</dt><dd>{formatHalalas(details.payment.changeHalalas)}</dd></div>
              )}
            </dl>
          </div>
        )}
      </AppModal>

      <AppModal
        open={cancelTarget !== null}
        title={`إلغاء الفاتورة ${cancelTarget?.number ?? ''}`}
        okText="تأكيد الإلغاء"
        cancelText="تراجع"
        okButtonProps={{ danger: true }}
        confirmLoading={cancelling}
        onOk={() => void handleCancel()}
        onCancel={() => setCancelTarget(null)}
      >
        <p>
          سيُوثَّق الإلغاء بسبب، وتُرجع كميات الأصناف إلى المخزون مرة
          واحدة فقط، ويبقى رقم الفاتورة محجوزًا ولا يُعاد استخدامه.
          لا يمكن تعديل الفاتورة الصادرة أو حذفها.
        </p>
        {cancelError && (
          <AppAlert type="error" title={cancelError} role="alert" />
        )}
        <label htmlFor="invoice-cancel-reason">سبب الإلغاء</label>
        <AppTextArea
          id="invoice-cancel-reason"
          rows={3}
          value={cancelReason}
          onChange={(event) => setCancelReason(event.target.value)}
          placeholder="مثال: خطأ في إدخال الأصناف باتفاق العميل"
        />
      </AppModal>

      <AppModal
        open={deleteTarget !== null}
        title="حذف المسودة"
        okText="حذف نهائي"
        cancelText="تراجع"
        okButtonProps={{ danger: true }}
        onOk={() => void handleDeleteDraft()}
        onCancel={() => setDeleteTarget(null)}
      >
        <p>ستُحذف هذه المسودة نهائيًا. لم يكن لها رقم رسمي ولا أثر على المخزون.</p>
      </AppModal>

      <InvoicePreviewModal
        open={preview !== null}
        invoice={preview}
        onClose={() => setPreview(null)}
      />

      <p className="invoices-screen-id" aria-hidden="true">
        INVOICES-LIST-001
      </p>
    </div>
  )
}

export default InvoicesListPage
