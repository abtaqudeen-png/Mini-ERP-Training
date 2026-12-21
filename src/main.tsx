// تشغيل React
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// إعدادات Ant Design
import { ConfigProvider } from 'antd'
import 'antd/dist/reset.css'

// الهوية البصرية المشتركة
import { appTheme } from './app/theme'

// لغة النظام العربية لنصوص Ant Design الافتراضية
import { appLocale } from './app/locale'

// تنسيقات النظام وخطوطه
import './index.css'

// المكون الرئيسي
import App from './app/App'

// تشغيل التطبيق بإعدادات الهوية والاتجاه العربي
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider direction="rtl" locale={appLocale} theme={appTheme}>
      <App />
    </ConfigProvider>
  </StrictMode>,
)