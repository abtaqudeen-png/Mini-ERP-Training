
/// <reference types="vitest/config" />

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],

  // لا تمسح الطرفية حتى تظهر أخطاء Rust أثناء تطوير Tauri
  clearScreen: false,

  // منفذ ثابت يطابق devUrl في إعدادات Tauri
  server: {
    port: 5173,
    strictPort: true,
  },

  // إعدادات تقسيم ملفات التطبيق عند بناء نسخة الإنتاج
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: 'antd-vendor',
              test: /node_modules[\\/](antd|@ant-design)[\\/]/,
              priority: 15,
            },
            {
              name: 'vendor',
              test: /node_modules[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },

  // إعداد اختبارات المكونات باستخدام jsdom دون تشغيل Chromium
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    clearMocks: true,
  },
})
