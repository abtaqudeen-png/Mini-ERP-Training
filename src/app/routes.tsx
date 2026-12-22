// نظام مسارات التطبيق (Routing)
//
// اخترنا HashRouter بدل BrowserRouter لأن التطبيق سيعمل داخل Tauri
// دون خادم ويب: مسارات BrowserRouter تنكسر عند إعادة التحميل أو فتح
// رابط داخلي من ملف محلي، بينما مسارات Hash تعمل دون خادم ودون إنترنت.
//
// كل صفحة تُحمَّل عند الحاجة فقط (Lazy Loading) فتنفصل في ملف مستقل
// عند البناء (Code Splitting)، ولا تُحمَّل الشاشات غير المفتوحة.
import { createHashRouter } from 'react-router'
import type { RouteObject } from 'react-router'

import AppLayout from './layout/AppLayout'
import PageLoading from './layout/PageLoading'
import RouteErrorPage from './pages/RouteErrorPage'

// تعريف المسارات
// عند إضافة شاشة جديدة: أضف مسارًا هنا بتحميل كسول، وعنصر تنقل في AppLayout
export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    // حالة التحميل الأولى أثناء تحميل الصفحة الافتتاحية
    HydrateFallback: PageLoading,
    // معالجة أخطاء تحميل الصفحات وعرضها
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: async () => {
          const page = await import('./pages/FoundationHome')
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
]

export const router = createHashRouter(appRoutes)
