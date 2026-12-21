import logo from '../assets/logo.svg'

// استيراد المكونات المشتركة
import AppButton from '../components/ui/AppButton'
import AppCard from '../components/ui/AppCard'
import AppInput from '../components/forms/AppInput'

function App() {
  return (
    <main style={{ padding: 24 }}>
      {/* هوية النظام */}
      <img src={logo} alt="شعار النظام" width={64} height={64} />
      <h1>نظام إدارة الفواتير</h1>

      {/* اختبار البطاقة وحقل الإدخال والزر */}
      <AppCard title="بيانات العميل" style={{ maxWidth: 420 }}>
        <AppInput
          placeholder="أدخل اسم العميل"
          allowClear
        />

        <div style={{ marginTop: 16 }}>
          <AppButton type="primary">
            حفظ
          </AppButton>
        </div>
      </AppCard>
    </main>
  )
}

export default App