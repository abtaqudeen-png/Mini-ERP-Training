// مؤشر تحميل موحد يظهر أثناء تحميل صفحة (Lazy Loading)
import AppSpin from '../../components/feedback/AppSpin'
import './PageLoading.css'

function PageLoading() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <AppSpin size="large" />
      <p>جارٍ تحميل الصفحة…</p>
    </div>
  )
}

export default PageLoading
