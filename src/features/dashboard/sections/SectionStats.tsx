// صف مؤشرات صغيرة موحد داخل أقسام لوحة التحكم
import { memo } from 'react'

export interface SectionStat {
  label: string
  value: string
  tone?: 'default' | 'success' | 'warning' | 'error'
}

function SectionStats({ stats }: { stats: SectionStat[] }) {
  return (
    <dl className="section-stats">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`section-stat is-${stat.tone ?? 'default'}`}
        >
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default memo(SectionStats)
