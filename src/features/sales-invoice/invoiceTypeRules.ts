// قواعد تحديد نوع الفاتورة SALES-INVOICE-001
//
// قواعد صريحة قابلة للتطوير في خدمة إدارة الفاتورة، لا شرط واحد في
// الواجهة: تراعي طبيعة المعاملة والصفة الضريبية للمشتري معًا، لا
// كونه فردًا أو منشأة أو جهة حكومية وحده. عند نقص البيانات أو
// تعارضها النتيجة «يتطلب مراجعة المستخدم» دون تصنيف بالتخمين.
// استثناء المبسطة للتوريدات التي تقل عن 1000 ر.س (المادة 53 من
// اللائحة التنفيذية) جواز مشروط يشمل المشتري المسجل عند انطباق
// شروطه، وتطبيقه اختيار موثق من المستخدم لا افتراض صامت.

import { invoiceConfig } from './invoiceConfig'

export type BuyerTaxStatus =
  | 'final-consumer'
  | 'registered'
  | 'unregistered'
  | 'government'
  | 'unknown'

export type TransactionNature =
  | 'personal-consumption'
  | 'business-supply'
  | 'government-supply'
  | 'unknown'

export type BuyerKind =
  | 'natural-person'
  | 'legal-entity'
  | 'sole-establishment'
  | 'unknown'

export type InvoiceType = 'tax' | 'simplified'

export interface InvoiceTypeInput {
  buyerTaxStatus: BuyerTaxStatus
  transactionNature: TransactionNature
  // طبيعة المشتري غير المسجل: فرد مستهلك أم كيان لنشاطه
  buyerKind?: BuyerKind
  // قيمة التوريد بالهللات (صافي الفاتورة) لفحص حد الاستثناء
  supplyValueHalalas: number
  // اختيار موثق من المستخدم لتطبيق استثناء أقل من 1000 ر.س
  applySimplifiedException?: boolean
  buyerVatNumber?: string
  // حد الاستثناء من إعدادات النظام؛ الافتراضي قيمة invoiceConfig
  simplifiedExceptionThresholdHalalas?: number
}

export interface InvoiceTypeDecision {
  // null تعني: يتطلب مراجعة المستخدم، لا تصنيف بالتخمين
  type: InvoiceType | null
  needsReview: boolean
  // الرقم الضريبي مطلوب لهذه الفاتورة (مشترٍ مسجل وفاتورة ضريبية)
  vatNumberRequired: boolean
  reasons: string[]
}

export const BUYER_TAX_STATUS_LABELS: Record<BuyerTaxStatus, string> = {
  'final-consumer': 'مستهلك نهائي',
  registered: 'مشترٍ مسجل في ضريبة القيمة المضافة',
  unregistered: 'مشترٍ غير مسجل',
  government: 'جهة حكومية',
  unknown: 'غير معروف',
}

export const TRANSACTION_NATURE_LABELS: Record<TransactionNature, string> = {
  'personal-consumption': 'بيع لاستهلاك شخصي',
  'business-supply': 'توريد لنشاط تجاري',
  'government-supply': 'توريد لجهة حكومية',
  unknown: 'غير محددة',
}

export const BUYER_KIND_LABELS: Record<BuyerKind, string> = {
  'natural-person': 'فرد',
  'legal-entity': 'شخص اعتباري / كيان مؤسس',
  'sole-establishment': 'مؤسسة فردية',
  unknown: 'غير معروف',
}

export const INVOICE_TYPE_LABELS: Record<InvoiceType, string> = {
  tax: 'فاتورة ضريبية',
  simplified: 'فاتورة ضريبية مبسطة',
}

// الرقم الضريبي السعودي: 15 رقمًا يبدأ وينتهي بالرقم 3
export function isValidSaudiVatNumber(value: string): boolean {
  return /^3\d{13}3$/.test(value.trim())
}

function review(reason: string): InvoiceTypeDecision {
  return {
    type: null,
    needsReview: true,
    vatNumberRequired: false,
    reasons: [reason],
  }
}

function decided(
  type: InvoiceType,
  reason: string,
  vatNumberRequired = false,
): InvoiceTypeDecision {
  return { type, needsReview: false, vatNumberRequired, reasons: [reason] }
}

// فحص استثناء المادة 53 لحالة أصلها فاتورة ضريبية
function withExceptionCheck(
  input: InvoiceTypeInput,
  taxReason: string,
  vatNumberRequired: boolean,
): InvoiceTypeDecision {
  if (!input.applySimplifiedException) {
    return decided('tax', taxReason, vatNumberRequired)
  }
  const threshold =
    input.simplifiedExceptionThresholdHalalas ??
    invoiceConfig.simplifiedExceptionThresholdHalalas
  if (input.supplyValueHalalas >= threshold) {
    return review(
      'استثناء الفاتورة المبسطة لا ينطبق: قيمة التوريد لا تقل عن 1000 ر.س، فيلزم مراجعة المستخدم.',
    )
  }
  return decided(
    'simplified',
    'فاتورة مبسطة باستثناء المادة 53 لتوريد يقل عن 1000 ر.س باختيار موثق.',
    false,
  )
}

export function decideInvoiceType(
  input: InvoiceTypeInput,
): InvoiceTypeDecision {
  const { buyerTaxStatus, transactionNature } = input

  if (buyerTaxStatus === 'unknown' || transactionNature === 'unknown') {
    return review(
      'بيانات الصفة الضريبية أو طبيعة المعاملة غير مكتملة، فيلزم مراجعة المستخدم دون تصنيف بالتخمين.',
    )
  }

  switch (buyerTaxStatus) {
    case 'final-consumer': {
      if (transactionNature !== 'personal-consumption') {
        return review(
          'تعارض بين صفة المستهلك النهائي وطبيعة المعاملة، فيلزم مراجعة المستخدم.',
        )
      }
      return decided(
        'simplified',
        'بيع لمستهلك نهائي لاستهلاكه الشخصي: فاتورة ضريبية مبسطة.',
      )
    }

    case 'registered': {
      if (transactionNature === 'personal-consumption') {
        return review(
          'مشترٍ مسجل بمعاملة استهلاك شخصي: يلزم مراجعة المستخدم لتحديد الصفة الفعلية للشراء.',
        )
      }
      return withExceptionCheck(
        input,
        'معاملة تستوجب فاتورة ضريبية لمشترٍ مسجل، ويُطلب رقمه الضريبي.',
        true,
      )
    }

    case 'unregistered': {
      const kind = input.buyerKind ?? 'unknown'
      if (kind === 'unknown') {
        return review(
          'طبيعة المشتري غير المسجل غير معروفة (فرد مستهلك أم كيان لنشاطه)، فيلزم مراجعة المستخدم.',
        )
      }
      if (kind === 'natural-person') {
        if (transactionNature !== 'personal-consumption') {
          return review(
            'فرد غير مسجل بمعاملة غير استهلاكية: يلزم مراجعة المستخدم.',
          )
        }
        return decided(
          'simplified',
          'فرد مستهلك نهائي غير مسجل: فاتورة ضريبية مبسطة.',
        )
      }
      // شخص اعتباري غير خاضع أو مؤسسة فردية أو كيان مؤسس لنشاطه
      if (transactionNature === 'personal-consumption') {
        return review(
          'كيان غير مسجل بمعاملة استهلاك شخصي: يلزم مراجعة المستخدم.',
        )
      }
      return withExceptionCheck(
        input,
        'كيان غير مسجل يشتري لنشاطه: الأصل فاتورة ضريبية وفق المادة 53.',
        false,
      )
    }

    case 'government': {
      // صفة الجهة الحكومية وحدها لا تحسم النوع؛ طبيعة التوريد تحسمه
      if (transactionNature === 'personal-consumption') {
        return decided(
          'simplified',
          'شراء لاستهلاك شخصي: فاتورة ضريبية مبسطة ولو كان المشتري من منسوبي جهة حكومية.',
        )
      }
      if (transactionNature === 'government-supply') {
        return withExceptionCheck(
          input,
          'توريد خاضع لجهة حكومية بصفتها الاعتبارية: الأصل فاتورة ضريبية وفق المادة 53.',
          false,
        )
      }
      return review(
        'طبيعة التوريد لجهة حكومية غير واضحة، فيلزم مراجعة المستخدم دون حسم بصفة الجهة وحدها.',
      )
    }
  }
}
