// قسم النشاط الأخير: أحدث الفواتير والعملاء والمنتجات
import { memo } from 'react'
import {
  AppstoreOutlined,
  FileTextOutlined,
  UserAddOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'

import AppEmpty from '../../../components/data-display/AppEmpty'
import { formatDate } from '../format'
import type { DashboardData } from '../mockDashboardService'

const KIND_ICONS: Record<DashboardData['activity'][number]['kind'], ReactNode> =
  {
    invoice: <FileTextOutlined aria-hidden />,
    customer: <UserAddOutlined aria-hidden />,
    product: <AppstoreOutlined aria-hidden />,
  }

function ActivitySection({
  activity,
}: {
  activity: DashboardData['activity']
}) {
  if (activity.length === 0) {
    return <AppEmpty description="لا يوجد نشاط حديث" />
  }

  return (
    <ul className="activity-list">
      {activity.map((item) => (
        <li key={`${item.kind}-${item.id}`} className="activity-item">
          <span className="activity-icon">{KIND_ICONS[item.kind]}</span>
          <span className="activity-body">
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </span>
          <time dateTime={item.date.toISOString()}>
            {formatDate(item.date)}
          </time>
        </li>
      ))}
    </ul>
  )
}

export default memo(ActivitySection)
