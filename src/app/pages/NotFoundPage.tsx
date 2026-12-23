// صفحة المسار غير الموجود
import { useNavigate } from 'react-router'

import AppButton from '../../components/ui/AppButton'
import AppCard from '../../components/ui/AppCard'
import AppEmpty from '../../components/data-display/AppEmpty'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <AppCard>
      <AppEmpty description="الصفحة المطلوبة غير موجودة" />
      <div style={{ marginTop: 16, textAlign: 'center' }}>
        <AppButton type="primary" onClick={() => navigate('/')}>
          العودة إلى لوحة التحكم
        </AppButton>
      </div>
    </AppCard>
  )
}

export default NotFoundPage
