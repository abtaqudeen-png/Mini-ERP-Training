// شاشة إدارة العملاء CUSTOMERS-001
//
// قائمة عملاء بـ AppTable مع بحث وفلترة بالنوع وفرز وترقيم، وعرض
// تفاصيل وإضافة وتعديل عبر نوافذ، وبيانات وهمية من خدمة معزولة.
import { useEffect, useMemo, useState } from 'react'
import {
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons'

import AppEmpty from '../../components/data-display/AppEmpty'
import AppTable from '../../components/data-display/AppTable'
import type { AppTableColumns } from '../../components/data-display/AppTable'
import AppTag from '../../components/data-display/AppTag'
import AppAlert from '../../components/feedback/AppAlert'
import AppSpin from '../../components/feedback/AppSpin'
import AppInput from '../../components/forms/AppInput'
import AppSelect from '../../components/forms/AppSelect'
import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'
import CustomerDetailsModal from './CustomerDetailsModal'
import CustomerFormModal from './CustomerFormModal'
import {
  CUSTOMER_TYPE_LABELS,
  mockCustomersService,
} from './mockCustomersService'
import type {
  Customer,
  CustomerInput,
  CustomersService,
  CustomerType,
} from './mockCustomersService'
import './CustomersPage.css'

interface CustomersPageProps {
  // قابلة للحقن في الاختبارات؛ الافتراضي خدمة البيانات الوهمية
  service?: CustomersService
}

type TypeFilter = CustomerType | 'all'

const PAGE_SIZE = 8

const dateFormatter = new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

function CustomersPage({ service = mockCustomersService }: CustomersPageProps) {
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [loadNonce, setLoadNonce] = useState(0)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [detailsCustomer, setDetailsCustomer] = useState<Customer | null>(
    null,
  )
  const [formState, setFormState] = useState<{
    open: boolean
    customer: Customer | null
  }>({ open: false, customer: null })
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const isLoading = customers === null && !loadError

  useEffect(() => {
    let cancelled = false

    service
      .listCustomers()
      .then((loaded) => {
        if (!cancelled) {
          setCustomers(loaded)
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
  }, [service, loadNonce])

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (customers ?? []).filter((customer) => {
      if (typeFilter !== 'all' && customer.type !== typeFilter) {
        return false
      }
      if (!query) {
        return true
      }
      return [customer.name, customer.phone, customer.email, customer.code]
        .join(' ')
        .toLowerCase()
        .includes(query)
    })
  }, [customers, search, typeFilter])

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleTypeChange = (value: TypeFilter) => {
    setTypeFilter(value)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setCurrentPage(1)
  }

  const handleFormSubmit = async (input: CustomerInput) => {
    if (formState.customer) {
      const updated = await service.updateCustomer(
        formState.customer.id,
        input,
      )
      setCustomers((previous) =>
        (previous ?? []).map((customer) =>
          customer.id === updated.id ? updated : customer,
        ),
      )
      setSuccessMessage(`تم حفظ تعديلات العميل «${updated.name}» بنجاح.`)
    } else {
      const created = await service.createCustomer(input)
      setCustomers((previous) => [created, ...(previous ?? [])])
      // إظهار العميل الجديد في أعلى القائمة دون فلاتر تحجبه
      clearFilters()
      setSuccessMessage(`تمت إضافة العميل «${created.name}» بنجاح.`)
    }
    setFormState({ open: false, customer: null })
  }

  const columns: AppTableColumns<Customer> = [
    {
      title: 'العميل',
      dataIndex: 'name',
      key: 'name',
      width: 142,
      sorter: (a, b) => a.name.localeCompare(b.name, 'ar'),
      render: (_value, customer) => (
        <span className="customer-name-cell">
          <strong>{customer.name}</strong>
          <span>{customer.code}</span>
        </span>
      ),
    },
    {
      title: 'النوع',
      dataIndex: 'type',
      key: 'type',
      width: 78,
      sorter: (a, b) => a.type.localeCompare(b.type),
      render: (type: CustomerType) => (
        <AppTag color={type === 'organization' ? 'blue' : 'green'}>
          {CUSTOMER_TYPE_LABELS[type]}
        </AppTag>
      ),
    },
    {
      title: 'رقم الهاتف',
      dataIndex: 'phone',
      key: 'phone',
      width: 102,
      render: (phone: string) => (
        <span dir="ltr" className="customer-ltr">
          {phone}
        </span>
      ),
    },
    {
      title: 'البريد الإلكتروني',
      dataIndex: 'email',
      key: 'email',
      width: 158,
      ellipsis: true,
      render: (email: string) => (
        <span dir="ltr" className="customer-ltr">
          {email}
        </span>
      ),
    },
    {
      title: 'تاريخ الإضافة',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 98,
      sorter: (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      defaultSortOrder: 'descend',
      render: (value: Date) => dateFormatter.format(value),
    },
    {
      title: 'إجراءات',
      key: 'actions',
      width: 80,
      fixed: 'right',
      render: (_value, customer) => (
        <span className="customer-actions">
          <AppButton
            type="text"
            icon={<EyeOutlined aria-hidden />}
            aria-label={`عرض تفاصيل ${customer.name}`}
            onClick={() => setDetailsCustomer(customer)}
          />
          <AppButton
            type="text"
            icon={<EditOutlined aria-hidden />}
            aria-label={`تعديل ${customer.name}`}
            onClick={() =>
              setFormState({ open: true, customer })
            }
          />
        </span>
      ),
    },
  ]

  const hasActiveFilter = search.trim() !== '' || typeFilter !== 'all'

  return (
    <div className="customers-page">
      <header className="customers-header">
        <div>
          <h1 className="customers-title">إدارة العملاء</h1>
          <p className="customers-subtitle">
            {customers
              ? `إجمالي العملاء ${customers.length} عميلًا`
              : 'قائمة العملاء وبيانات التواصل معهم'}
          </p>
        </div>
        <AppButton
          type="primary"
          icon={<PlusOutlined aria-hidden />}
          onClick={() => setFormState({ open: true, customer: null })}
        >
          إضافة عميل جديد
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

      <AppCard className="customers-card">
        <div className="customers-toolbar">
          <div className="customers-search">
            <label htmlFor="customers-search">البحث عن عميل</label>
            <AppInput
              id="customers-search"
              placeholder="ابحث بالاسم أو الهاتف أو البريد أو الرمز"
              prefix={<SearchOutlined aria-hidden />}
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              allowClear
            />
          </div>

          <div className="customers-filter">
            <label htmlFor="customers-type-filter">نوع العميل</label>
            <AppSelect
              id="customers-type-filter"
              value={typeFilter}
              allowClear={false}
              options={[
                { value: 'all', label: 'جميع الأنواع' },
                { value: 'individual', label: 'فرد' },
                { value: 'organization', label: 'منشأة' },
              ]}
              onChange={(value) => handleTypeChange(value as TypeFilter)}
            />
          </div>

          {hasActiveFilter && (
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          )}
        </div>

        {isLoading && (
          <div className="customers-loading" role="status" aria-live="polite">
            <AppSpin size="large" />
            <p>جارٍ تحميل قائمة العملاء…</p>
          </div>
        )}

        {loadError && (
          <AppAlert
            type="error"
            title="تعذر تحميل قائمة العملاء"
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

        {customers && customers.length === 0 && (
          <AppEmpty description="لا يوجد عملاء بعد">
            <AppButton
              type="primary"
              icon={<PlusOutlined aria-hidden />}
              onClick={() => setFormState({ open: true, customer: null })}
            >
              إضافة أول عميل
            </AppButton>
          </AppEmpty>
        )}

        {customers && customers.length > 0 && filteredCustomers.length === 0 && (
          <AppEmpty description="لا توجد نتائج مطابقة للبحث أو الفلترة">
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          </AppEmpty>
        )}

        {customers && filteredCustomers.length > 0 && (
          <AppTable<Customer>
            columns={columns}
            dataSource={filteredCustomers}
            pagination={{
              current: currentPage,
              pageSize: PAGE_SIZE,
              showSizeChanger: false,
              showTotal: (total) => `الإجمالي: ${total} عميلًا`,
              onChange: setCurrentPage,
            }}
            locale={{ emptyText: 'لا توجد بيانات' }}
            scroll={{ x: 658 }}
          />
        )}
      </AppCard>

      <CustomerDetailsModal
        customer={detailsCustomer}
        onClose={() => setDetailsCustomer(null)}
        onEdit={(customer) => {
          setDetailsCustomer(null)
          setFormState({ open: true, customer })
        }}
      />

      <CustomerFormModal
        // مفتاح جديد لكل فتح حتى تُهيأ الحقول بقيم العميل الصحيح
        key={`${formState.open}-${formState.customer?.id ?? 'new'}`}
        open={formState.open}
        customer={formState.customer}
        onCancel={() => setFormState({ open: false, customer: null })}
        onSubmit={handleFormSubmit}
      />

      <p className="customers-screen-id" aria-hidden="true">
        CUSTOMERS-001
      </p>
    </div>
  )
}

export default CustomersPage
