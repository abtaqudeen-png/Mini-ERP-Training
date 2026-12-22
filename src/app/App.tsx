// المكون الرئيسي: يربط نظام المسارات بالتطبيق
// الهوية واللغة والاتجاه تُضبط في main.tsx عبر ConfigProvider
import { RouterProvider } from 'react-router'

import { router } from './routes'

function App() {
  return <RouterProvider router={router} />
}

export default App
