// خدمة بيانات العملاء الوهمية CUSTOMERS-001
//
// بيانات وهمية في ذاكرة التطبيق فقط لمرحلة تدريب الواجهات، معزولة عن
// الشاشة خلف واجهة خدمة (قائمة/إضافة/تعديل) تُستبدل لاحقًا بخدمة
// حقيقية دون تغيير الواجهة. الإضافات والتعديلات تبقى أثناء جلسة
// التطبيق الحالية ولا تُحفظ بعد إغلاقه.

export type CustomerType = 'individual' | 'organization'

export interface Customer {
  id: string
  code: string
  name: string
  type: CustomerType
  phone: string
  email: string
  address: string
  notes: string
  createdAt: Date
  updatedAt: Date
}

export interface CustomerInput {
  name: string
  type: CustomerType
  phone: string
  email: string
  address: string
  notes?: string
}

export interface CustomersService {
  listCustomers: () => Promise<Customer[]>
  createCustomer: (input: CustomerInput) => Promise<Customer>
  updateCustomer: (id: string, input: CustomerInput) => Promise<Customer>
}

export const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  individual: 'فرد',
  organization: 'منشأة',
}

type SeedCustomer = Omit<Customer, 'id' | 'code' | 'createdAt' | 'updatedAt'> & {
  createdDaysAgo: number
}

const SEED_CUSTOMERS: SeedCustomer[] = [
  { name: 'مؤسسة النور التجارية', type: 'organization', phone: '0551234567', email: 'info@alnoor.example.sa', address: 'الرياض — حي الملز، طريق صلاح الدين', notes: 'عميل جملة، يفضل الفواتير الشهرية المجمعة.', createdDaysAgo: 420 },
  { name: 'أحمد محمد الشمري', type: 'individual', phone: '0502345678', email: 'ahmed.shammari@example.com', address: 'الرياض — حي النرجس، شارع الأمير محمد بن سلمان', notes: '', createdDaysAgo: 390 },
  { name: 'شركة الأفق للتوريدات', type: 'organization', phone: '0563456789', email: 'sales@alufuq.example.sa', address: 'جدة — حي الروضة، طريق الأمير سلطان', notes: 'يتطلب أمر شراء قبل إصدار الفاتورة.', createdDaysAgo: 365 },
  { name: 'سارة عبدالله القحطاني', type: 'individual', phone: '0534567890', email: 'sara.qahtani@example.com', address: 'الدمام — حي الشاطئ، الكورنيش', notes: 'تفضل التواصل عبر البريد الإلكتروني.', createdDaysAgo: 340 },
  { name: 'محلات السلامة', type: 'organization', phone: '0545678901', email: 'orders@alsalama.example.sa', address: 'مكة المكرمة — حي العزيزية، شارع المسجد الحرام', notes: '', createdDaysAgo: 310 },
  { name: 'خالد سعيد العتيبي', type: 'individual', phone: '0556789012', email: 'khaled.otaibi@example.com', address: 'الرياض — حي الياسمين، طريق الملك فهد', notes: 'عميل متكرر لمستلزمات المكاتب.', createdDaysAgo: 285 },
  { name: 'مجموعة الرواد', type: 'organization', phone: '0507890123', email: 'info@alruwad.example.sa', address: 'الخبر — حي العقربية، طريق الملك عبدالعزيز', notes: 'لديهم فرعان، الفواتير باسم المجموعة.', createdDaysAgo: 260 },
  { name: 'نورة فهد الدوسري', type: 'individual', phone: '0568901234', email: 'noura.dosari@example.com', address: 'الرياض — حي حطين، شارع الأمير تركي الأول', notes: '', createdDaysAgo: 235 },
  { name: 'مؤسسة الخليج للتجارة', type: 'organization', phone: '0539012345', email: 'contact@alkhaleej.example.sa', address: 'الدمام — المنطقة الصناعية الثانية', notes: 'الدفع خلال 30 يومًا من تاريخ الفاتورة.', createdDaysAgo: 210 },
  { name: 'محمد علي الحربي', type: 'individual', phone: '0540123456', email: 'mohammed.harbi@example.com', address: 'المدينة المنورة — حي العوالي، طريق الملك عبدالله', notes: '', createdDaysAgo: 190 },
  { name: 'شركة البناء الحديث', type: 'organization', phone: '0551122334', email: 'projects@modernbuild.example.sa', address: 'الرياض — حي الصناعية، طريق الخرج', notes: 'مشاريع متعددة، يُذكر اسم المشروع في الملاحظات.', createdDaysAgo: 170 },
  { name: 'ريم خالد المطيري', type: 'individual', phone: '0502233445', email: 'reem.mutairi@example.com', address: 'جدة — حي السلامة، شارع صاري', notes: '', createdDaysAgo: 150 },
  { name: 'مكتبة المعرفة', type: 'organization', phone: '0563344556', email: 'info@almaarifa.example.sa', address: 'الرياض — حي العليا، طريق الملك فهد', notes: 'طلبات موسمية قبل بدء العام الدراسي.', createdDaysAgo: 132 },
  { name: 'عبدالرحمن حسن الزهراني', type: 'individual', phone: '0534455667', email: 'abdulrahman.z@example.com', address: 'جدة — حي أبحر الجنوبية، طريق الكورنيش', notes: '', createdDaysAgo: 118 },
  { name: 'مطاعم الضيافة', type: 'organization', phone: '0545566778', email: 'supply@aldiyafa.example.sa', address: 'الرياض — حي السفارات، شارع عبدالله السهمي', notes: 'توصيل صباحي قبل العاشرة.', createdDaysAgo: 104 },
  { name: 'هند وليد السبيعي', type: 'individual', phone: '0556677889', email: 'hind.subaie@example.com', address: 'الخبر — حي الراكة، طريق الملك فهد', notes: 'تفضل الدفع عند الاستلام.', createdDaysAgo: 92 },
  { name: 'صيدليات الشفاء', type: 'organization', phone: '0507788990', email: 'procurement@alshifa.example.sa', address: 'الرياض — حي الشفا، طريق ديراب', notes: '', createdDaysAgo: 80 },
  { name: 'فيصل ناصر الغامدي', type: 'individual', phone: '0568899001', email: 'faisal.ghamdi@example.com', address: 'مكة المكرمة — حي الشوقية، شارع إبراهيم الخليل', notes: '', createdDaysAgo: 68 },
  { name: 'مؤسسة التميز اللوجستية', type: 'organization', phone: '0539900112', email: 'ops@altamayoz.example.sa', address: 'الدمام — حي الميناء، طريق الملك عبدالعزيز', notes: 'شحنات أسبوعية منتظمة.', createdDaysAgo: 55 },
  { name: 'لينا عمر فاروق', type: 'individual', phone: '0541011121', email: 'lina.farouk@example.com', address: 'الرياض — حي الملقا، طريق أنس بن مالك', notes: '', createdDaysAgo: 43 },
  { name: 'شركة الواحة للمياه', type: 'organization', phone: '0552122232', email: 'sales@alwaha.example.sa', address: 'القصيم — بريدة، طريق الملك عبدالعزيز', notes: '', createdDaysAgo: 34 },
  { name: 'يوسف إبراهيم النجار', type: 'individual', phone: '0503233343', email: 'yousef.najjar@example.com', address: 'جدة — حي الفيحاء، شارع الأمير متعب', notes: 'عميل جديد، أُحيل من عميل حالي.', createdDaysAgo: 25 },
  { name: 'محلات العائلة', type: 'organization', phone: '0564344454', email: 'info@alaila.example.sa', address: 'المدينة المنورة — حي قربان، طريق الهجرة', notes: '', createdDaysAgo: 16 },
  { name: 'دانة سامي الحمدان', type: 'individual', phone: '0535455565', email: 'dana.hamdan@example.com', address: 'الرياض — حي قرطبة، طريق خالد بن الوليد', notes: '', createdDaysAgo: 7 },
]

function buildSeedCustomers(referenceDate: Date): Customer[] {
  return SEED_CUSTOMERS.map((seed, index) => {
    const createdAt = new Date(referenceDate)
    createdAt.setDate(createdAt.getDate() - seed.createdDaysAgo)
    const { createdDaysAgo: _ignored, ...fields } = seed
    return {
      ...fields,
      id: `customer-${index + 1}`,
      code: `CUS-${String(index + 1).padStart(3, '0')}`,
      createdAt,
      updatedAt: createdAt,
    }
  })
}

function normalizeInput(input: CustomerInput): Required<CustomerInput> {
  return {
    name: input.name.trim(),
    type: input.type,
    phone: input.phone.replace(/[\s-]/g, ''),
    email: input.email.trim().toLowerCase(),
    address: input.address.trim(),
    notes: (input.notes ?? '').trim(),
  }
}

function delay(ms: number): Promise<void> {
  return ms > 0
    ? new Promise((resolve) => setTimeout(resolve, ms))
    : Promise.resolve()
}

// إنشاء خدمة عملاء وهمية مستقلة (تُستخدم في الاختبارات بحالة نظيفة)
export function createMockCustomersService(
  initialCustomers: Customer[] = buildSeedCustomers(new Date()),
  delayMs = 350,
): CustomersService {
  let customers = initialCustomers.map((customer) => ({ ...customer }))
  let sequence = customers.length

  const assertUnique = (input: Required<CustomerInput>, excludeId?: string) => {
    const duplicatePhone = customers.some(
      (customer) => customer.id !== excludeId && customer.phone === input.phone,
    )
    if (duplicatePhone) {
      throw new Error('رقم الهاتف مسجل لعميل آخر بالفعل.')
    }
    const duplicateEmail = customers.some(
      (customer) => customer.id !== excludeId && customer.email === input.email,
    )
    if (duplicateEmail) {
      throw new Error('البريد الإلكتروني مسجل لعميل آخر بالفعل.')
    }
  }

  return {
    async listCustomers() {
      await delay(delayMs)
      // نسخة من القائمة حتى لا تعدّل الشاشة حالة الخدمة مباشرة
      return customers.map((customer) => ({ ...customer }))
    },

    async createCustomer(input) {
      await delay(delayMs)
      const normalized = normalizeInput(input)
      assertUnique(normalized)
      sequence += 1
      const now = new Date()
      const customer: Customer = {
        ...normalized,
        id: `customer-${sequence}-${now.getTime()}`,
        code: `CUS-${String(sequence).padStart(3, '0')}`,
        createdAt: now,
        updatedAt: now,
      }
      customers = [customer, ...customers]
      return { ...customer }
    },

    async updateCustomer(id, input) {
      await delay(delayMs)
      const existing = customers.find((customer) => customer.id === id)
      if (!existing) {
        throw new Error('العميل المطلوب غير موجود.')
      }
      const normalized = normalizeInput(input)
      assertUnique(normalized, id)
      const updated: Customer = {
        ...existing,
        ...normalized,
        updatedAt: new Date(),
      }
      customers = customers.map((customer) =>
        customer.id === id ? updated : customer,
      )
      return { ...updated }
    },
  }
}

// خدمة التطبيق الافتراضية: حالة واحدة أثناء جلسة التشغيل
export const mockCustomersService = createMockCustomersService()
