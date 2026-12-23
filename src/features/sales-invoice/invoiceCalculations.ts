// حسابات فاتورة المبيعات SALES-INVOICE-001 — دوال نقية مستقلة عن الواجهة
//
// كل المبالغ بالهللات كأعداد صحيحة (100 هللة = 1 ر.س) لتجنب أخطاء
// الأعداد العائمة، وكل مبلغ يُقرَّب إلى هللتين بتقريب النصف لأعلى
// (Half-Up). ضريبة كل سطر تُحسب وتُقرَّب ثم تُجمع، لا تُحسب على
// إجمالي الفاتورة. خصم الفاتورة يُوزَّع تناسبيًا على السطور بطريقة
// أكبر باقٍ بالهللات فيتطابق مجموع الحصص مع الخصم الأصلي تمامًا.

export interface CalculationLineInput {
  quantity: number
  // سعر الوحدة بالهللات قبل الضريبة
  unitPriceHalalas: number
  // نسبة خصم السطر ٪ (0–100)
  discountPercent: number
}

export interface CalculatedLine {
  // إجمالي السطر = الكمية × سعر الوحدة
  grossHalalas: number
  // خصم السطر = إجمالي السطر × نسبة الخصم
  lineDiscountHalalas: number
  // أساس السطر = إجمالي السطر − خصم السطر
  baseHalalas: number
  // حصة السطر من خصم الفاتورة الموزع
  invoiceDiscountShareHalalas: number
  // الخاضع للضريبة = أساس السطر − حصته من خصم الفاتورة
  taxableHalalas: number
  // ضريبة السطر = الخاضع × نسبة الضريبة، مقربة Half-Up
  vatHalalas: number
  // إجمالي السطر شاملًا ضريبته
  totalHalalas: number
}

export interface InvoiceTotals {
  lines: CalculatedLine[]
  // مجموع إجماليات السطور قبل أي خصم
  itemsTotalHalalas: number
  // خصومات السطور + خصم الفاتورة
  totalDiscountHalalas: number
  // مجموع الخاضع للضريبة
  taxableTotalHalalas: number
  // مجموع ضرائب السطور المقربة
  vatTotalHalalas: number
  // صافي الفاتورة = الخاضع + الضريبة
  netHalalas: number
}

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'credit' | 'other'

export interface PaymentCalculation {
  // المدفوع فعليًا = الأقل من المستلم وصافي الفاتورة
  paidActualHalalas: number
  // المتبقي = الصافي − المدفوع فعليًا
  remainingHalalas: number
  // الباقي النقدي للعميل = الزيادة النقدية
  changeHalalas: number
}

// تقريب النصف لأعلى لقسمة أعداد صحيحة موجبة: round(numerator/denominator)
function divideRoundHalfUp(numerator: number, denominator: number): number {
  const quotient = Math.floor(numerator / denominator)
  const remainder = numerator - quotient * denominator
  return remainder * 2 >= denominator ? quotient + 1 : quotient
}

// تحويل مبلغ بالريال إلى هللات بتقريب Half-Up عبر النص العشري،
// حتى لا تخدعنا الأعداد العائمة (2.675 تُقرَّب 268 هللة لا 267)
export function toHalalas(riyals: number): number {
  if (!Number.isFinite(riyals)) {
    return 0
  }
  const sign = riyals < 0 ? -1 : 1
  const text = Math.abs(riyals).toFixed(10)
  const [whole, fraction = ''] = text.split('.')
  const halalas =
    Number(whole) * 100 + Number(fraction.slice(0, 2).padEnd(2, '0'))
  const rest = fraction.slice(2)
  const rounded = rest !== '' && Number(rest[0]) >= 5 ? halalas + 1 : halalas
  return sign * rounded
}

export function fromHalalas(halalas: number): number {
  return halalas / 100
}

// نسبة مئوية إلى نقاط أساس صحيحة (15٪ = 1500) لحساب دقيق دون عوائم
function percentToBasisPoints(percent: number): number {
  return Math.round(percent * 100)
}

// توزيع مبلغ بالهللات تناسبيًا مع أوزان السطور بطريقة أكبر باقٍ:
// الحصص الصحيحة أولًا، والهللات المتبقية لأكبر البواقي الكسرية،
// والتعادل يُحسم بترتيب السطور. مجموع الحصص يساوي المبلغ تمامًا،
// ولا تتجاوز حصة سطر وزنه (أساسه) لأن المبلغ لا يتجاوز مجموع الأوزان.
export function distributeByLargestRemainder(
  amountHalalas: number,
  weightsHalalas: number[],
): number[] {
  const totalWeight = weightsHalalas.reduce((sum, weight) => sum + weight, 0)
  if (amountHalalas <= 0 || totalWeight <= 0) {
    return weightsHalalas.map(() => 0)
  }
  const shares = weightsHalalas.map((weight) =>
    Math.floor((amountHalalas * weight) / totalWeight),
  )
  const remainders = weightsHalalas.map(
    (weight, index) =>
      amountHalalas * weight - shares[index] * totalWeight,
  )
  let leftover = amountHalalas - shares.reduce((sum, share) => sum + share, 0)
  const order = weightsHalalas
    .map((_, index) => index)
    .sort((a, b) =>
      remainders[b] !== remainders[a]
        ? remainders[b] - remainders[a]
        : a - b,
    )
  for (const index of order) {
    if (leftover <= 0) {
      break
    }
    if (shares[index] < weightsHalalas[index]) {
      shares[index] += 1
      leftover -= 1
    }
  }
  return shares
}

// حساب الفاتورة كاملة: سطور وخصم فاتورة ونسبة ضريبة من الإعدادات
export function calculateInvoice(
  lines: CalculationLineInput[],
  invoiceDiscountHalalas: number,
  vatRatePercent: number,
): InvoiceTotals {
  const vatBasisPoints = percentToBasisPoints(vatRatePercent)

  const partial = lines.map((line) => {
    const grossHalalas = Math.round(line.quantity * line.unitPriceHalalas)
    const lineDiscountHalalas = divideRoundHalfUp(
      grossHalalas * percentToBasisPoints(line.discountPercent),
      10_000,
    )
    return {
      grossHalalas,
      lineDiscountHalalas,
      baseHalalas: grossHalalas - lineDiscountHalalas,
    }
  })

  const shares = distributeByLargestRemainder(
    invoiceDiscountHalalas,
    partial.map((line) => line.baseHalalas),
  )

  const calculatedLines: CalculatedLine[] = partial.map((line, index) => {
    const taxableHalalas = line.baseHalalas - shares[index]
    const vatHalalas = divideRoundHalfUp(
      taxableHalalas * vatBasisPoints,
      10_000,
    )
    return {
      ...line,
      invoiceDiscountShareHalalas: shares[index],
      taxableHalalas,
      vatHalalas,
      totalHalalas: taxableHalalas + vatHalalas,
    }
  })

  const sum = (pick: (line: CalculatedLine) => number) =>
    calculatedLines.reduce((total, line) => total + pick(line), 0)

  const taxableTotalHalalas = sum((line) => line.taxableHalalas)
  const vatTotalHalalas = sum((line) => line.vatHalalas)

  return {
    lines: calculatedLines,
    itemsTotalHalalas: sum((line) => line.grossHalalas),
    totalDiscountHalalas:
      sum((line) => line.lineDiscountHalalas) + invoiceDiscountHalalas,
    taxableTotalHalalas,
    vatTotalHalalas,
    netHalalas: taxableTotalHalalas + vatTotalHalalas,
  }
}

// فصل مبالغ الدفع: الصافي والمستلم والباقي/المتبقي لا تُخلط
export function calculatePayment(
  netHalalas: number,
  receivedHalalas: number,
  method: PaymentMethod,
): PaymentCalculation {
  const paidActualHalalas = Math.min(
    Math.max(receivedHalalas, 0),
    netHalalas,
  )
  return {
    paidActualHalalas,
    remainingHalalas: netHalalas - paidActualHalalas,
    changeHalalas:
      method === 'cash' && receivedHalalas > netHalalas
        ? receivedHalalas - netHalalas
        : 0,
  }
}

const moneyFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// عرض مبلغ بالهللات بصيغة 869.40 ر.س بأرقام لاتينية
export function formatHalalas(halalas: number): string {
  return `${moneyFormatter.format(fromHalalas(halalas))} ر.س`
}
