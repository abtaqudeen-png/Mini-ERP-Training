// شاشة فاتورة المبيعات SALES-INVOICE-001
//
// إنشاء فاتورة مبيعات ببيانات وهمية: رأس فاتورة وأصناف وحسابات ودفع
// ومعاينة وإصدار وإلغاء، دون قائمة فواتير. الواجهة تعرض وتدخل فقط؛
// الحسابات في invoiceCalculations، وقواعد النوع في invoiceTypeRules،
// والمخزون في inventoryService، وإدارة الفاتورة والترقيم ومنع
// التكرار في mockSalesInvoiceService.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Checkbox, InputNumber } from 'antd'
import {
  DeleteOutlined,
  EyeOutlined,
  FileAddOutlined,
  PlusOutlined,
  SaveOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { useBlocker } from 'react-router'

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
import { mockCustomersService } from '../customers/mockCustomersService'
import type {
  Customer,
  CustomersService,
} from '../customers/mockCustomersService'
import { CUSTOMER_TYPE_LABELS } from '../customers/mockCustomersService'
import { mockProductsService } from '../products/mockProductsService'
import type {
  Product,
  ProductsService,
} from '../products/mockProductsService'
import { useSettings } from '../settings/useSettings'
import {
  calculateInvoice,
  calculatePayment,
  formatHalalas,
  fromHalalas,
  toHalalas,
} from './invoiceCalculations'
import type { PaymentMethod } from './invoiceCalculations'
import {
  BUYER_KIND_LABELS,
  BUYER_TAX_STATUS_LABELS,
  INVOICE_TYPE_LABELS,
  TRANSACTION_NATURE_LABELS,
  decideInvoiceType,
} from './invoiceTypeRules'
import type {
  BuyerKind,
  BuyerTaxStatus,
  TransactionNature,
} from './invoiceTypeRules'
import {
  INVOICE_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  mockSalesInvoiceService,
} from './mockSalesInvoiceService'
import type {
  InvoiceInput,
  SalesInvoice,
  SalesInvoiceService,
} from './mockSalesInvoiceService'
import InvoicePreviewModal from './InvoicePreviewModal'
import './SalesInvoicePage.css'

interface SalesInvoicePageProps {
  // قابلة للحقن في الاختبارات؛ الافتراضي الخدمات الوهمية الحالية
  customersService?: CustomersService
  productsService?: ProductsService
  invoiceService?: SalesInvoiceService
}

interface DraftLine {
  key: string
  productId: string | null
  quantity: number
  unitPriceSar: number
  discountPercent: number
}

let lineSequence = 0
function emptyLine(): DraftLine {
  lineSequence += 1
  return {
    key: `line-${lineSequence}`,
    productId: null,
    quantity: 1,
    unitPriceSar: 0,
    discountPercent: 0,
  }
}

function newOperationKey(): string {
  return `issue-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function toDateInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function SalesInvoicePage({
  customersService = mockCustomersService,
  productsService = mockProductsService,
  invoiceService = mockSalesInvoiceService,
}: SalesInvoicePageProps) {
  const settings = useSettings()
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [products, setProducts] = useState<Product[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [loadNonce, setLoadNonce] = useState(0)

  const [customerId, setCustomerId] = useState<string | null>(null)
  const [buyerTaxStatus, setBuyerTaxStatus] =
    useState<BuyerTaxStatus>('final-consumer')
  const [transactionNature, setTransactionNature] =
    useState<TransactionNature>('personal-consumption')
  const [buyerKind, setBuyerKind] = useState<BuyerKind>('unknown')
  const [buyerVatNumber, setBuyerVatNumber] = useState('')
  const [applyException, setApplyException] = useState(false)
  const [issueDateText, setIssueDateText] = useState(() =>
    toDateInputValue(new Date()),
  )
  const [dueDateText, setDueDateText] = useState('')
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState<DraftLine[]>(() => [emptyLine()])
  const [invoiceDiscountSar, setInvoiceDiscountSar] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [receivedSar, setReceivedSar] = useState(0)
  const [receivedTouched, setReceivedTouched] = useState(false)

  const [operationKey, setOperationKey] = useState(newOperationKey)
  const [draftId, setDraftId] = useState<string | null>(null)
  const [issuedInvoice, setIssuedInvoice] = useState<SalesInvoice | null>(
    null,
  )
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const errorsRef = useRef<HTMLDivElement>(null)

  const isLoading = (customers === null || products === null) && !loadError
  const isLocked = issuedInvoice !== null
  const isDirty =
    !isLocked &&
    (lines.some((line) => line.productId !== null) || notes.trim() !== '')

  // تأكيد قبل مغادرة مسودة غير محفوظة
  const blocker = useBlocker(isDirty)
  useEffect(() => {
    if (!isDirty) {
      return
    }
    const handler = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      customersService.listCustomers(),
      productsService.listProducts(),
    ])
      .then(([loadedCustomers, loadedProducts]) => {
        if (!cancelled) {
          setCustomers(loadedCustomers)
          setProducts(loadedProducts)
          setLoadError(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [customersService, productsService, loadNonce])

  const productById = useMemo(
    () => new Map((products ?? []).map((product) => [product.id, product])),
    [products],
  )
  const selectedCustomer = useMemo(
    () => (customers ?? []).find((customer) => customer.id === customerId),
    [customers, customerId],
  )

  const selectedLines = useMemo(
    () => lines.filter((line) => line.productId !== null),
    [lines],
  )

  const totals = useMemo(
    () =>
      calculateInvoice(
        selectedLines.map((line) => ({
          quantity: line.quantity,
          unitPriceHalalas: toHalalas(line.unitPriceSar),
          discountPercent: line.discountPercent,
        })),
        toHalalas(invoiceDiscountSar),
        settings.defaultVatRatePercent,
      ),
    [selectedLines, invoiceDiscountSar, settings.defaultVatRatePercent],
  )

  const effectiveReceivedSar = receivedTouched
    ? receivedSar
    : fromHalalas(totals.netHalalas)
  const payment = useMemo(
    () =>
      calculatePayment(
        totals.netHalalas,
        toHalalas(effectiveReceivedSar),
        paymentMethod,
      ),
    [totals.netHalalas, effectiveReceivedSar, paymentMethod],
  )

  const typeDecision = useMemo(
    () =>
      decideInvoiceType({
        buyerTaxStatus,
        transactionNature,
        buyerKind,
        supplyValueHalalas: totals.netHalalas,
        applySimplifiedException: applyException,
        buyerVatNumber,
        simplifiedExceptionThresholdHalalas:
          settings.simplifiedExceptionThresholdHalalas,
      }),
    [
      buyerTaxStatus,
      transactionNature,
      buyerKind,
      totals.netHalalas,
      applyException,
      buyerVatNumber,
      settings.simplifiedExceptionThresholdHalalas,
    ],
  )

  const showExceptionOption =
    totals.netHalalas > 0 &&
    totals.netHalalas <
      settings.simplifiedExceptionThresholdHalalas &&
    (buyerTaxStatus === 'registered' ||
      buyerTaxStatus === 'government' ||
      (buyerTaxStatus === 'unregistered' && buyerKind !== 'natural-person'))

  const buildInput = useCallback((): InvoiceInput => {
    return {
      customerId,
      customerName: selectedCustomer
        ? selectedCustomer.name
        : 'عميل نقدي',
      buyerTaxStatus,
      transactionNature,
      buyerKind,
      buyerVatNumber: buyerVatNumber.trim() || undefined,
      applySimplifiedException: applyException,
      issueDate: new Date(issueDateText),
      dueDate: dueDateText ? new Date(`${dueDateText}T23:59:59`) : null,
      lines: selectedLines.map((line) => {
        const product = productById.get(line.productId as string)
        return {
          productId: line.productId as string,
          productCode: product?.code ?? '',
          productName: product?.name ?? '',
          quantity: line.quantity,
          unitPriceHalalas: toHalalas(line.unitPriceSar),
          discountPercent: line.discountPercent,
        }
      }),
      invoiceDiscountHalalas: toHalalas(invoiceDiscountSar),
      paymentMethod,
      receivedHalalas: toHalalas(effectiveReceivedSar),
      notes: notes.trim() || undefined,
    }
  }, [
    customerId,
    selectedCustomer,
    buyerTaxStatus,
    transactionNature,
    buyerKind,
    buyerVatNumber,
    applyException,
    issueDateText,
    dueDateText,
    selectedLines,
    productById,
    invoiceDiscountSar,
    paymentMethod,
    effectiveReceivedSar,
    notes,
  ])

  // لقطة معاينة قبل الإصدار من المدخلات الحالية
  const previewInvoice: SalesInvoice | null = useMemo(() => {
    if (issuedInvoice) {
      return issuedInvoice
    }
    if (selectedLines.length === 0) {
      return null
    }
    const input = buildInput()
    return {
      id: 'preview',
      number: null,
      status: 'draft',
      paymentStatus: null,
      type: typeDecision.type,
      typeReasons: typeDecision.reasons,
      input,
      totals,
      payment,
      vatRatePercent: settings.defaultVatRatePercent,
      operationKey,
      createdAt: input.issueDate,
    }
  }, [
    issuedInvoice,
    selectedLines.length,
    buildInput,
    typeDecision,
    totals,
    payment,
    operationKey,
    settings.defaultVatRatePercent,
  ])

  const updateLine = (key: string, patch: Partial<DraftLine>) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    )
  }

  const selectProduct = (key: string, productId: string) => {
    const product = productById.get(productId)
    if (!product) {
      return
    }
    setLines((current) => {
      const duplicate = current.find(
        (line) =>
          line.key !== key &&
          line.productId === productId &&
          toHalalas(line.unitPriceSar) === toHalalas(product.salePrice) &&
          line.discountPercent === 0,
      )
      if (duplicate) {
        // دمج الصنف المكرر في سطره بدل تكراره
        return current
          .filter((line) => line.key !== key)
          .map((line) =>
            line.key === duplicate.key
              ? { ...line, quantity: line.quantity + 1 }
              : line,
          )
      }
      return current.map((line) =>
        line.key === key
          ? {
              ...line,
              productId,
              unitPriceSar: product.salePrice,
              discountPercent: 0,
            }
          : line,
      )
    })
  }

  const resetForNewInvoice = () => {
    setCustomerId(null)
    setBuyerTaxStatus('final-consumer')
    setTransactionNature('personal-consumption')
    setBuyerKind('unknown')
    setBuyerVatNumber('')
    setApplyException(false)
    setIssueDateText(toDateInputValue(new Date()))
    setDueDateText('')
    setNotes('')
    setLines([emptyLine()])
    setInvoiceDiscountSar(0)
    setPaymentMethod('cash')
    setReceivedSar(0)
    setReceivedTouched(false)
    setOperationKey(newOperationKey())
    setDraftId(null)
    setIssuedInvoice(null)
    setErrors([])
    setSuccessMessage(null)
    // تحديث الكميات المتاحة بعد خصم/إرجاع المخزون
    setLoadNonce((nonce) => nonce + 1)
  }

  const showErrors = (messages: string[]) => {
    setErrors(messages)
    setSuccessMessage(null)
    requestAnimationFrame(() => errorsRef.current?.focus())
  }

  const handleSaveDraft = async () => {
    setBusy(true)
    try {
      const draft = await invoiceService.saveDraft(buildInput())
      setDraftId(draft.id)
      setErrors([])
      setSuccessMessage('حُفظت المسودة دون رقم رسمي ودون خصم مخزون.')
    } catch (error) {
      showErrors([error instanceof Error ? error.message : 'تعذر حفظ المسودة.'])
    } finally {
      setBusy(false)
    }
  }

  const handleIssue = useCallback(async () => {
    if (busy || issuedInvoice) {
      return
    }
    setBusy(true)
    try {
      const issued = await invoiceService.issueInvoice(
        buildInput(),
        operationKey,
        draftId ?? undefined,
      )
      setIssuedInvoice(issued)
      setErrors([])
      setSuccessMessage(
        `صدرت الفاتورة ${issued.number} بصافي ${formatHalalas(issued.totals.netHalalas)} وخُصمت الكميات من المخزون.`,
      )
      setLoadNonce((nonce) => nonce + 1)
    } catch (error) {
      showErrors([
        error instanceof Error ? error.message : 'تعذر إصدار الفاتورة.',
      ])
    } finally {
      setBusy(false)
    }
  }, [busy, issuedInvoice, invoiceService, buildInput, operationKey, draftId])

  const handleCancel = async () => {
    if (!issuedInvoice) {
      return
    }
    setBusy(true)
    try {
      const cancelled = await invoiceService.cancelInvoice(
        issuedInvoice.id,
        cancelReason,
      )
      setIssuedInvoice(cancelled)
      setCancelOpen(false)
      setCancelReason('')
      setErrors([])
      setSuccessMessage(
        `أُلغيت الفاتورة ${cancelled.number} وأُعيدت كمياتها للمخزون، وبقي رقمها محجوزًا.`,
      )
      setLoadNonce((nonce) => nonce + 1)
    } catch (error) {
      showErrors([
        error instanceof Error ? error.message : 'تعذر إلغاء الفاتورة.',
      ])
    } finally {
      setBusy(false)
    }
  }

  // اختصارات لوحة مفاتيح للكاشير
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.altKey && event.key.toLowerCase() === 'n' && !isLocked) {
        event.preventDefault()
        setLines((current) => [...current, emptyLine()])
      } else if (event.altKey && event.key.toLowerCase() === 'p') {
        event.preventDefault()
        setPreviewOpen(true)
      } else if (event.ctrlKey && event.key === 'Enter') {
        event.preventDefault()
        void handleIssue()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleIssue, isLocked])

  const productOptions = (products ?? []).map((product) => {
    const disabled =
      product.status !== 'active' || product.quantity <= 0
    const reason =
      product.status !== 'active'
        ? 'موقوف'
        : product.quantity <= 0
          ? 'نافد'
          : `المتاح ${product.quantity}`
    return {
      value: product.id,
      label: `${product.code} — ${product.name} (${reason})`,
      disabled,
    }
  })

  const columns: AppTableColumns<DraftLine> = [
    {
      title: 'المنتج',
      key: 'product',
      width: 180,
      render: (_, line) => (
        <AppSelect
          id={`invoice-product-${line.key}`}
          aria-label="المنتج"
          placeholder="اختر منتجًا بالاسم أو الرمز"
          showSearch
          optionFilterProp="label"
          value={line.productId ?? undefined}
          options={productOptions}
          disabled={isLocked}
          onChange={(value) => selectProduct(line.key, value as string)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'الكمية',
      key: 'quantity',
      width: 64,
      render: (_, line) => (
        <InputNumber
          aria-label="الكمية"
          min={0}
          precision={0}
          value={line.quantity}
          disabled={isLocked || !line.productId}
          onChange={(value) =>
            updateLine(line.key, { quantity: value ?? 0 })
          }
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'سعر الوحدة',
      key: 'price',
      width: 84,
      render: (_, line) => (
        <InputNumber
          aria-label="سعر الوحدة"
          min={0}
          precision={2}
          value={line.unitPriceSar}
          disabled={isLocked || !line.productId}
          onChange={(value) =>
            updateLine(line.key, { unitPriceSar: value ?? 0 })
          }
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'خصم ٪',
      key: 'discount',
      width: 70,
      render: (_, line) => (
        <InputNumber
          aria-label="نسبة خصم السطر"
          min={0}
          max={100}
          precision={2}
          value={line.discountPercent}
          disabled={isLocked || !line.productId}
          onChange={(value) =>
            updateLine(line.key, { discountPercent: value ?? 0 })
          }
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'قيمة الخصم',
      key: 'discountValue',
      width: 78,
      render: (_, line) => {
        const index = selectedLines.findIndex(
          (selected) => selected.key === line.key,
        )
        return index >= 0
          ? formatHalalas(totals.lines[index].lineDiscountHalalas)
          : '—'
      },
    },
    {
      title: 'إجمالي السطر',
      key: 'lineTotal',
      width: 84,
      render: (_, line) => {
        const index = selectedLines.findIndex(
          (selected) => selected.key === line.key,
        )
        return index >= 0
          ? formatHalalas(totals.lines[index].baseHalalas)
          : '—'
      },
    },
    {
      title: '',
      key: 'delete',
      width: 40,
      render: (_, line) => (
        <AppButton
          type="text"
          danger
          aria-label="حذف سطر"
          icon={<DeleteOutlined />}
          disabled={isLocked}
          onClick={() =>
            setLines((current) =>
              current.length > 1
                ? current.filter((item) => item.key !== line.key)
                : [emptyLine()],
            )
          }
        />
      ),
    },
  ]

  if (isLoading) {
    return (
      <div className="sales-invoice-page" role="status">
        <AppSpin tip="جارٍ تحميل العملاء والمنتجات…" />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="sales-invoice-page">
        <AppAlert
          type="error"
          message="تعذر تحميل العملاء والمنتجات"
          description="حدث خطأ أثناء جلب البيانات، وما أُدخل في الشاشة لم يُفقد."
          action={
            <AppButton onClick={() => setLoadNonce((nonce) => nonce + 1)}>
              إعادة المحاولة
            </AppButton>
          }
        />
      </div>
    )
  }

  const statusTag = issuedInvoice ? (
    <>
      <AppTag color={issuedInvoice.status === 'cancelled' ? 'red' : 'green'}>
        {INVOICE_STATUS_LABELS[issuedInvoice.status]} {issuedInvoice.number}
      </AppTag>
      {issuedInvoice.paymentStatus && (
        <AppTag color="blue">
          {PAYMENT_STATUS_LABELS[issuedInvoice.paymentStatus]}
        </AppTag>
      )}
    </>
  ) : (
    <AppTag>مسودة — لم تُصدر بعد</AppTag>
  )

  return (
    <div className="sales-invoice-page">
      <div className="sales-invoice-header">
        <div>
          <h1 className="sales-invoice-title">فاتورة مبيعات</h1>
          <p className="sales-invoice-subtitle">
            SALES-INVOICE-001 — أسعار قبل الضريبة، وضريبة{' '}
            {settings.defaultVatRatePercent}٪ افتراضية من الإعدادات.
            اختصارات: Alt+N صنف، Alt+P معاينة، Ctrl+Enter إصدار.
          </p>
        </div>
        <div className="sales-invoice-status">{statusTag}</div>
      </div>

      {successMessage && (
        <AppAlert
          type="success"
          message={successMessage}
          action={
            issuedInvoice ? (
              <>
                <AppButton onClick={() => setPreviewOpen(true)}>
                  معاينة / طباعة
                </AppButton>{' '}
                <AppButton onClick={resetForNewInvoice}>
                  فاتورة جديدة
                </AppButton>{' '}
                <AppButton onClick={() => setSuccessMessage(null)}>
                  البقاء
                </AppButton>
              </>
            ) : undefined
          }
        />
      )}
      {errors.length > 0 && (
        <div ref={errorsRef} tabIndex={-1}>
          <AppAlert
            type="error"
            message="تعذر الإصدار، راجع الأخطاء التالية"
            description={
              <ul className="sales-invoice-errors">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            }
          />
        </div>
      )}
      {(products ?? []).every(
        (product) => product.status !== 'active' || product.quantity <= 0,
      ) && (
        <AppAlert
          type="warning"
          message="لا توجد منتجات نشطة متاحة للبيع حاليًا."
        />
      )}

      <AppCard className="sales-invoice-card" title="بيانات الفاتورة">
        <div className="sales-invoice-grid">
          <label>
            العميل
            <AppSelect
              id="invoice-customer"
              aria-label="العميل"
              showSearch
              optionFilterProp="label"
              value={customerId ?? ''}
              disabled={isLocked}
              onChange={(value) =>
                setCustomerId(value ? (value as string) : null)
              }
              options={[
                { value: '', label: 'عميل نقدي (افتراضي)' },
                ...(customers ?? []).map((customer) => ({
                  value: customer.id,
                  label: `${customer.name} — ${CUSTOMER_TYPE_LABELS[customer.type]} — ${customer.phone}`,
                })),
              ]}
            />
          </label>
          <label>
            الصفة الضريبية للمشتري
            <AppSelect
              id="invoice-buyer-status"
              aria-label="الصفة الضريبية للمشتري"
              value={buyerTaxStatus}
              disabled={isLocked}
              onChange={(value) =>
                setBuyerTaxStatus(value as BuyerTaxStatus)
              }
              options={Object.entries(BUYER_TAX_STATUS_LABELS).map(
                ([value, label]) => ({ value, label }),
              )}
            />
          </label>
          <label>
            طبيعة المعاملة
            <AppSelect
              id="invoice-transaction-nature"
              aria-label="طبيعة المعاملة"
              value={transactionNature}
              disabled={isLocked}
              onChange={(value) =>
                setTransactionNature(value as TransactionNature)
              }
              options={Object.entries(TRANSACTION_NATURE_LABELS).map(
                ([value, label]) => ({ value, label }),
              )}
            />
          </label>
          {buyerTaxStatus === 'unregistered' && (
            <label>
              طبيعة المشتري غير المسجل
              <AppSelect
                id="invoice-buyer-kind"
                aria-label="طبيعة المشتري غير المسجل"
                value={buyerKind}
                disabled={isLocked}
                onChange={(value) => setBuyerKind(value as BuyerKind)}
                options={Object.entries(BUYER_KIND_LABELS).map(
                  ([value, label]) => ({ value, label }),
                )}
              />
            </label>
          )}
          <label>
            الرقم الضريبي للعميل
            {typeDecision.vatNumberRequired ? ' (مطلوب)' : ' (اختياري)'}
            <AppInput
              aria-label="الرقم الضريبي للعميل"
              placeholder="15 رقمًا يبدأ وينتهي بـ 3"
              value={buyerVatNumber}
              disabled={isLocked}
              onChange={(event) => setBuyerVatNumber(event.target.value)}
            />
          </label>
          <label>
            تاريخ الإصدار ووقته
            <AppInput
              aria-label="تاريخ الإصدار ووقته"
              type="datetime-local"
              value={issueDateText}
              disabled={isLocked}
              onChange={(event) => setIssueDateText(event.target.value)}
            />
          </label>
          <label>
            تاريخ الاستحقاق (للجزئي/الآجل)
            <AppInput
              aria-label="تاريخ الاستحقاق"
              type="date"
              value={dueDateText}
              disabled={isLocked}
              onChange={(event) => setDueDateText(event.target.value)}
            />
          </label>
          <div className="sales-invoice-type">
            <span>نوع الفاتورة</span>
            {typeDecision.type ? (
              <AppTag color="blue">
                {INVOICE_TYPE_LABELS[typeDecision.type]}
              </AppTag>
            ) : (
              <AppTag color="orange">يتطلب مراجعة المستخدم</AppTag>
            )}
            <small>{typeDecision.reasons.join(' ')}</small>
            {showExceptionOption && (
              <Checkbox
                checked={applyException}
                disabled={isLocked}
                onChange={(event) => setApplyException(event.target.checked)}
              >
                تطبيق استثناء المادة 53 (مبسطة لتوريد يقل عن 1000 ر.س)
              </Checkbox>
            )}
          </div>
        </div>
        <label className="sales-invoice-notes">
          ملاحظات
          <AppTextArea
            aria-label="ملاحظات"
            autoSize={{ minRows: 1, maxRows: 3 }}
            value={notes}
            disabled={isLocked}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
      </AppCard>

      <AppCard className="sales-invoice-card" title="الأصناف">
        <AppTable<DraftLine>
          rowKey="key"
          columns={columns}
          dataSource={lines}
          pagination={false}
          tableLayout="fixed"
          scroll={{ x: '100%' }}
          locale={{
            emptyText: (
              <AppEmpty description="أضف صنفًا لبدء الفاتورة" />
            ),
          }}
        />
        <AppButton
          icon={<PlusOutlined />}
          disabled={isLocked}
          onClick={() => setLines((current) => [...current, emptyLine()])}
        >
          إضافة صنف
        </AppButton>
      </AppCard>

      <div className="sales-invoice-bottom">
        <AppCard className="sales-invoice-card" title="الإجماليات">
          <dl className="sales-invoice-totals">
            <div>
              <dt>إجمالي الأصناف</dt>
              <dd>{formatHalalas(totals.itemsTotalHalalas)}</dd>
            </div>
            <div>
              <dt>خصم الفاتورة (مبلغ يوزع على السطور)</dt>
              <dd>
                <InputNumber
                  aria-label="خصم الفاتورة"
                  min={0}
                  precision={2}
                  value={invoiceDiscountSar}
                  disabled={isLocked}
                  onChange={(value) => setInvoiceDiscountSar(value ?? 0)}
                />
              </dd>
            </div>
            <div>
              <dt>مجموع الخصومات</dt>
              <dd>{formatHalalas(totals.totalDiscountHalalas)}</dd>
            </div>
            <div>
              <dt>الخاضع للضريبة</dt>
              <dd>{formatHalalas(totals.taxableTotalHalalas)}</dd>
            </div>
            <div>
              <dt>
                ضريبة القيمة المضافة ({settings.defaultVatRatePercent}٪)
              </dt>
              <dd>{formatHalalas(totals.vatTotalHalalas)}</dd>
            </div>
            <div className="sales-invoice-net">
              <dt>صافي الفاتورة</dt>
              <dd>{formatHalalas(totals.netHalalas)}</dd>
            </div>
          </dl>
        </AppCard>

        <AppCard className="sales-invoice-card" title="الدفع">
          <div className="sales-invoice-payment">
            <label>
              طريقة الدفع
              <AppSelect
                id="invoice-payment-method"
                aria-label="طريقة الدفع"
                value={paymentMethod}
                disabled={isLocked}
                onChange={(value) =>
                  setPaymentMethod(value as PaymentMethod)
                }
                options={Object.entries(PAYMENT_METHOD_LABELS).map(
                  ([value, label]) => ({ value, label }),
                )}
              />
            </label>
            <label>
              المبلغ المستلم من العميل
              <InputNumber
                aria-label="المبلغ المستلم من العميل"
                min={0}
                precision={2}
                value={effectiveReceivedSar}
                disabled={isLocked}
                onChange={(value) => {
                  setReceivedTouched(true)
                  setReceivedSar(value ?? 0)
                }}
                style={{ width: '100%' }}
              />
            </label>
            <dl className="sales-invoice-totals">
              <div>
                <dt>صافي الفاتورة</dt>
                <dd>{formatHalalas(totals.netHalalas)}</dd>
              </div>
              <div>
                <dt>المدفوع فعليًا</dt>
                <dd>{formatHalalas(payment.paidActualHalalas)}</dd>
              </div>
              <div>
                <dt>المتبقي</dt>
                <dd>{formatHalalas(payment.remainingHalalas)}</dd>
              </div>
              <div>
                <dt>الباقي النقدي للعميل</dt>
                <dd>{formatHalalas(payment.changeHalalas)}</dd>
              </div>
            </dl>
          </div>
        </AppCard>
      </div>

      <div className="sales-invoice-actions">
        {!issuedInvoice && (
          <>
            <AppButton
              icon={<SaveOutlined />}
              loading={busy}
              onClick={() => void handleSaveDraft()}
            >
              حفظ مسودة
            </AppButton>
            <AppButton
              icon={<EyeOutlined />}
              disabled={selectedLines.length === 0}
              onClick={() => setPreviewOpen(true)}
            >
              معاينة
            </AppButton>
            <AppButton
              type="primary"
              loading={busy}
              disabled={busy}
              onClick={() => void handleIssue()}
            >
              إصدار الفاتورة
            </AppButton>
          </>
        )}
        {issuedInvoice && (
          <>
            <AppButton
              icon={<EyeOutlined />}
              onClick={() => setPreviewOpen(true)}
            >
              معاينة / طباعة
            </AppButton>
            {issuedInvoice.status === 'issued' && (
              <AppButton
                danger
                icon={<StopOutlined />}
                onClick={() => setCancelOpen(true)}
              >
                إلغاء الفاتورة
              </AppButton>
            )}
            <AppButton
              type="primary"
              icon={<FileAddOutlined />}
              onClick={resetForNewInvoice}
            >
              فاتورة جديدة
            </AppButton>
          </>
        )}
      </div>

      <InvoicePreviewModal
        open={previewOpen}
        invoice={previewInvoice}
        onClose={() => setPreviewOpen(false)}
      />

      <AppModal
        open={cancelOpen}
        title="إلغاء فاتورة مصدرة"
        okText="تأكيد الإلغاء"
        okButtonProps={{ danger: true, loading: busy }}
        onOk={() => void handleCancel()}
        onCancel={() => setCancelOpen(false)}
      >
        <p>
          سيُوثَّق الإلغاء بسبب، وتُعاد الكميات للمخزون مرة واحدة، ويبقى
          رقم الفاتورة محجوزًا لا يُستخدم مجددًا.
        </p>
        <label>
          سبب الإلغاء
          <AppTextArea
            aria-label="سبب الإلغاء"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
          />
        </label>
      </AppModal>

      <AppModal
        open={blocker.state === 'blocked'}
        title="مسودة غير محفوظة"
        okText="المغادرة دون حفظ"
        cancelText="البقاء"
        onOk={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      >
        <p>في الشاشة مسودة غير محفوظة، هل تريد المغادرة وفقدانها؟</p>
      </AppModal>
    </div>
  )
}

export default SalesInvoicePage
