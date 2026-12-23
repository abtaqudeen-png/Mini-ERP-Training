// شاشة إدارة المنتجات PRODUCTS-001
//
// قائمة منتجات بـ AppTable مع بحث بالاسم أو الرمز وفلترة بالتصنيف
// والحالة وفرز وترقيم، وعرض تفاصيل وإضافة وتعديل عبر نوافذ،
// وبيانات وهمية من خدمة معزولة.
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
import AppAlert from '../../components/feedback/AppAlert'
import AppSpin from '../../components/feedback/AppSpin'
import AppInput from '../../components/forms/AppInput'
import AppSelect from '../../components/forms/AppSelect'
import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'
import {
  PRODUCT_CATEGORIES,
  mockProductsService,
  stockStateOf,
} from './mockProductsService'
import type {
  Product,
  ProductInput,
  ProductsService,
} from './mockProductsService'
import ProductDetailsModal from './ProductDetailsModal'
import ProductFormModal from './ProductFormModal'
import ProductStatusTag from './ProductStatusTag'
import './ProductsPage.css'

interface ProductsPageProps {
  // قابلة للحقن في الاختبارات؛ الافتراضي خدمة البيانات الوهمية
  service?: ProductsService
}

// فلتر الحالة يجمع حالة المنتج وحالة مخزونه المشتقة
type StatusFilter = 'all' | 'active' | 'inactive' | 'low' | 'out'

const PAGE_SIZE = 8

const currencyFormatter = new Intl.NumberFormat('ar-SA-u-nu-latn', {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 0,
})

function matchesStatus(product: Product, filter: StatusFilter): boolean {
  switch (filter) {
    case 'all':
      return true
    case 'active':
      return product.status === 'active'
    case 'inactive':
      return product.status === 'inactive'
    case 'low':
      return product.status === 'active' && stockStateOf(product) === 'low'
    case 'out':
      return product.status === 'active' && stockStateOf(product) === 'out'
  }
}

function ProductsPage({ service = mockProductsService }: ProductsPageProps) {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [loadNonce, setLoadNonce] = useState(0)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null)
  const [formState, setFormState] = useState<{
    open: boolean
    product: Product | null
  }>({ open: false, product: null })
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const isLoading = products === null && !loadError

  useEffect(() => {
    let cancelled = false

    service
      .listProducts()
      .then((loaded) => {
        if (!cancelled) {
          setProducts(loaded)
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

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (products ?? []).filter((product) => {
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false
      }
      if (!matchesStatus(product, statusFilter)) {
        return false
      }
      if (!query) {
        return true
      }
      return (
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query)
      )
    })
  }, [products, search, categoryFilter, statusFilter])

  const resetPage = () => setCurrentPage(1)

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('all')
    setStatusFilter('all')
    resetPage()
  }

  const handleFormSubmit = async (input: ProductInput) => {
    if (formState.product) {
      const updated = await service.updateProduct(formState.product.id, input)
      setProducts((previous) =>
        (previous ?? []).map((product) =>
          product.id === updated.id ? updated : product,
        ),
      )
      setSuccessMessage(`تم حفظ تعديلات المنتج «${updated.name}» بنجاح.`)
    } else {
      const created = await service.createProduct(input)
      setProducts((previous) => [created, ...(previous ?? [])])
      clearFilters()
      setSuccessMessage(`تمت إضافة المنتج «${created.name}» بنجاح.`)
    }
    setFormState({ open: false, product: null })
  }

  const columns: AppTableColumns<Product> = [
    {
      title: 'الرمز',
      dataIndex: 'code',
      key: 'code',
      width: 72,
      sorter: (a, b) => a.code.localeCompare(b.code),
      render: (code: string) => (
        <span dir="ltr" className="product-ltr">
          {code}
        </span>
      ),
    },
    {
      title: 'الاسم',
      dataIndex: 'name',
      key: 'name',
      width: 126,
      ellipsis: true,
      sorter: (a, b) => a.name.localeCompare(b.name, 'ar'),
      defaultSortOrder: 'ascend',
      render: (name: string) => <strong className="product-name">{name}</strong>,
    },
    {
      title: 'التصنيف',
      dataIndex: 'category',
      key: 'category',
      width: 104,
      ellipsis: true,
      sorter: (a, b) => a.category.localeCompare(b.category, 'ar'),
    },
    {
      title: 'سعر البيع',
      dataIndex: 'salePrice',
      key: 'salePrice',
      width: 76,
      sorter: (a, b) => a.salePrice - b.salePrice,
      render: (value: number) => currencyFormatter.format(value),
    },
    {
      title: 'التكلفة',
      dataIndex: 'purchaseCost',
      key: 'purchaseCost',
      width: 70,
      sorter: (a, b) => a.purchaseCost - b.purchaseCost,
      render: (value: number) => currencyFormatter.format(value),
    },
    {
      title: 'الكمية',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 52,
      sorter: (a, b) => a.quantity - b.quantity,
    },
    {
      title: 'الحالة',
      key: 'status',
      width: 94,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (_value, product) => <ProductStatusTag product={product} />,
    },
    {
      title: 'إجراءات',
      key: 'actions',
      width: 80,
      fixed: 'right',
      render: (_value, product) => (
        <span className="product-actions">
          <AppButton
            type="text"
            icon={<EyeOutlined aria-hidden />}
            aria-label={`عرض تفاصيل ${product.name}`}
            onClick={() => setDetailsProduct(product)}
          />
          <AppButton
            type="text"
            icon={<EditOutlined aria-hidden />}
            aria-label={`تعديل ${product.name}`}
            onClick={() => setFormState({ open: true, product })}
          />
        </span>
      ),
    },
  ]

  const hasActiveFilter =
    search.trim() !== '' || categoryFilter !== 'all' || statusFilter !== 'all'

  return (
    <div className="products-page">
      <header className="products-header">
        <div>
          <h1 className="products-title">إدارة المنتجات</h1>
          <p className="products-subtitle">
            {products
              ? `إجمالي المنتجات ${products.length} منتجًا`
              : 'قائمة المنتجات وأسعارها ومخزونها'}
          </p>
        </div>
        <AppButton
          type="primary"
          icon={<PlusOutlined aria-hidden />}
          onClick={() => setFormState({ open: true, product: null })}
        >
          إضافة منتج جديد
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

      <AppCard className="products-card">
        <div className="products-toolbar">
          <div className="products-search">
            <label htmlFor="products-search">البحث عن منتج</label>
            <AppInput
              id="products-search"
              placeholder="ابحث بالاسم أو رمز المنتج"
              prefix={<SearchOutlined aria-hidden />}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                resetPage()
              }}
              allowClear
            />
          </div>

          <div className="products-filter">
            <label htmlFor="products-category-filter">التصنيف</label>
            <AppSelect
              id="products-category-filter"
              value={categoryFilter}
              allowClear={false}
              options={[
                { value: 'all', label: 'جميع التصنيفات' },
                ...PRODUCT_CATEGORIES.map((category) => ({
                  value: category,
                  label: category,
                })),
              ]}
              onChange={(value) => {
                setCategoryFilter(value as string)
                resetPage()
              }}
            />
          </div>

          <div className="products-filter">
            <label htmlFor="products-status-filter">حالة المنتج</label>
            <AppSelect
              id="products-status-filter"
              value={statusFilter}
              allowClear={false}
              options={[
                { value: 'all', label: 'جميع الحالات' },
                { value: 'active', label: 'نشط' },
                { value: 'inactive', label: 'موقوف' },
                { value: 'low', label: 'منخفض المخزون' },
                { value: 'out', label: 'نافد' },
              ]}
              onChange={(value) => {
                setStatusFilter(value as StatusFilter)
                resetPage()
              }}
            />
          </div>

          {hasActiveFilter && (
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          )}
        </div>

        {isLoading && (
          <div className="products-loading" role="status" aria-live="polite">
            <AppSpin size="large" />
            <p>جارٍ تحميل قائمة المنتجات…</p>
          </div>
        )}

        {loadError && (
          <AppAlert
            type="error"
            title="تعذر تحميل قائمة المنتجات"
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

        {products && products.length === 0 && (
          <AppEmpty description="لا توجد منتجات بعد">
            <AppButton
              type="primary"
              icon={<PlusOutlined aria-hidden />}
              onClick={() => setFormState({ open: true, product: null })}
            >
              إضافة أول منتج
            </AppButton>
          </AppEmpty>
        )}

        {products && products.length > 0 && filteredProducts.length === 0 && (
          <AppEmpty description="لا توجد نتائج مطابقة للبحث أو الفلترة">
            <AppButton onClick={clearFilters}>مسح البحث والفلترة</AppButton>
          </AppEmpty>
        )}

        {products && filteredProducts.length > 0 && (
          <AppTable<Product>
            columns={columns}
            dataSource={filteredProducts}
            size="small"
            pagination={{
              current: currentPage,
              pageSize: PAGE_SIZE,
              showSizeChanger: false,
              showTotal: (total) => `الإجمالي: ${total} منتجًا`,
              onChange: setCurrentPage,
            }}
            locale={{ emptyText: 'لا توجد بيانات' }}
            scroll={{ x: 674 }}
          />
        )}
      </AppCard>

      <ProductDetailsModal
        product={detailsProduct}
        onClose={() => setDetailsProduct(null)}
        onEdit={(product) => {
          setDetailsProduct(null)
          setFormState({ open: true, product })
        }}
      />

      <ProductFormModal
        key={`${formState.open}-${formState.product?.id ?? 'new'}`}
        open={formState.open}
        product={formState.product}
        onCancel={() => setFormState({ open: false, product: null })}
        onSubmit={handleFormSubmit}
      />

      <p className="products-screen-id" aria-hidden="true">
        PRODUCTS-001
      </p>
    </div>
  )
}

export default ProductsPage
