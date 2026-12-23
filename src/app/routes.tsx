// نظام مسارات التطبيق (Routing)
//
// اخترنا HashRouter بدل BrowserRouter لأن التطبيق سيعمل داخل Tauri
// دون خادم ويب: مسارات BrowserRouter تنكسر عند إعادة التحميل أو فتح
// رابط داخلي من ملف محلي، بينما مسارات Hash تعمل دون خادم ودون إنترنت.
//
// كل صفحة تُحمَّل عند الحاجة فقط (Lazy Loading) فتنفصل في ملف مستقل
// عند البناء (Code Splitting)، ولا تُحمَّل الشاشات غير المفتوحة.
//
// شاشة تسجيل الدخول LOGIN-001 هي أول شاشة عند تشغيل التطبيق: كل
// المسارات الداخلية محمية بـ ProtectedRoute، فدون نجاح الدخول يُعاد
// المستخدم إلى /login حتى عند فتح رابط داخلي مباشرة.
import { createHashRouter } from 'react-router'
import type { RouteObject } from 'react-router'

import ProtectedRoute from '../features/auth/ProtectedRoute'
import AppLayout from './layout/AppLayout'
import PageLoading from './layout/PageLoading'
import RouteErrorPage from './pages/RouteErrorPage'

// تعريف المسارات
// عند إضافة شاشة داخلية جديدة: أضفها داخل المسارات المحمية بتحميل
// كسول، وعنصر تنقل مقابلًا في AppLayout
export const appRoutes: RouteObject[] = [
  {
    // شاشة تسجيل الدخول LOGIN-001: خارج الهيكل العام، دون قائمة جانبية
    path: '/login',
    HydrateFallback: PageLoading,
    errorElement: <RouteErrorPage />,
    lazy: async () => {
      const page = await import('../features/auth/LoginPage')
      return { Component: page.default }
    },
  },
  {
    // حماية كل الصفحات الداخلية قبل نجاح تسجيل الدخول
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        // حالة التحميل الأولى أثناء تحميل الصفحة الافتتاحية
        HydrateFallback: PageLoading,
        // معالجة أخطاء تحميل الصفحات وعرضها
        errorElement: <RouteErrorPage />,
        children: [
          {
            // لوحة التحكم DASH-001 هي الصفحة الداخلية الرئيسية
            index: true,
            lazy: async () => {
              const page = await import(
                '../features/dashboard/DashboardPage'
              )
              return { Component: page.default }
            },
          },
          {
            // إدارة العملاء CUSTOMERS-001
            path: 'customers',
            lazy: async () => {
              const page = await import(
                '../features/customers/CustomersPage'
              )
              return { Component: page.default }
            },
          },
          {
            // إدارة المنتجات PRODUCTS-001
            path: 'products',
            lazy: async () => {
              const page = await import(
                '../features/products/ProductsPage'
              )
              return { Component: page.default }
            },
          },
          {
            // فاتورة المبيعات SALES-INVOICE-001
            path: 'sales-invoice',
            lazy: async () => {
              const page = await import(
                '../features/sales-invoice/SalesInvoicePage'
              )
              return { Component: page.default }
            },
          },
          {
            // قائمة الفواتير INVOICES-LIST-001
            path: 'invoices',
            lazy: async () => {
              const page = await import(
                '../features/invoices/InvoicesListPage'
              )
              return { Component: page.default }
            },
          },
          {
            // إعدادات النظام SETTINGS-001
            path: 'settings',
            lazy: async () => {
              const page = await import(
                '../features/settings/SettingsPage'
              )
              return { Component: page.default }
            },
          },
          {
            path: '*',
            lazy: async () => {
              const page = await import('./pages/NotFoundPage')
              return { Component: page.default }
            },
          },
        ],
      },
    ],
  },
]

export const router = createHashRouter(appRoutes)
