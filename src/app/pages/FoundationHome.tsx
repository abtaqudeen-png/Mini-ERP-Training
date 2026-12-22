// صفحة الأساس المؤقتة: تثبت عمل الهيكل والمسارات قبل بناء الشاشات التجارية
// ليست شاشة تجارية ولا تعرض بيانات عمل
import AppAlert from '../../components/feedback/AppAlert'
import AppCard from '../../components/ui/AppCard'

function FoundationHome() {
  return (
    <AppCard title="الرئيسية">
      <h1>نظام إدارة الفواتير</h1>
      <AppAlert
        type="info"
        message="أساس التطبيق جاهز"
        description="اكتملت مكتبة المكونات المشتركة وهيكل التطبيق ونظام المسارات. ستُبنى الشاشات التجارية في المراحل التالية داخل هذا الهيكل."
      />
    </AppCard>
  )
}

export default FoundationHome
