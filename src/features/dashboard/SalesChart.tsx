// رسم تطور المبيعات ومقارنة الفترات
//
// لا توجد مكتبة رسوم بيانية مثبتة في المشروع، ولا تُضاف مكتبات دون
// موافقة صاحب المشروع؛ لذا الرسم SVG خفيف مرسوم يدويًا بهوية النظام،
// مع ملخص نصي لقارئات الشاشة بدل الاعتماد على الصورة وحدها.
import { memo, useMemo } from 'react'

import { formatCompact, formatCurrency, formatGrowth } from './format'
import type { DashboardData } from './mockDashboardService'

interface SalesChartProps {
  sales: DashboardData['sales']
  periodLabel: string
}

const WIDTH = 720
const HEIGHT = 260
const PADDING = { top: 16, right: 16, bottom: 32, left: 56 }

function SalesChart({ sales, periodLabel }: SalesChartProps) {
  const { currentPath, previousPath, areaPath, maxValue, points } =
    useMemo(() => {
      const max = Math.max(
        ...sales.series.flatMap((point) => [point.current, point.previous]),
        1,
      )
      const innerWidth = WIDTH - PADDING.left - PADDING.right
      const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
      const stepX =
        sales.series.length > 1 ? innerWidth / (sales.series.length - 1) : 0

      const toPoint = (value: number, index: number) => ({
        x: PADDING.left + index * stepX,
        y: PADDING.top + innerHeight - (value / max) * innerHeight,
      })

      const currentPoints = sales.series.map((point, index) =>
        toPoint(point.current, index),
      )
      const previousPoints = sales.series.map((point, index) =>
        toPoint(point.previous, index),
      )
      const toPath = (pts: Array<{ x: number; y: number }>) =>
        pts
          .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`)
          .join(' ')

      const baseline = PADDING.top + innerHeight
      const area =
        currentPoints.length > 0
          ? `${toPath(currentPoints)} L${currentPoints[currentPoints.length - 1].x},${baseline} L${currentPoints[0].x},${baseline} Z`
          : ''

      return {
        currentPath: toPath(currentPoints),
        previousPath: toPath(previousPoints),
        areaPath: area,
        maxValue: max,
        points: currentPoints,
      }
    }, [sales.series])

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map(
    (ratio) => maxValue * ratio,
  )
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
  // إظهار كل تسمية محور عند قلة النقاط، وكل خامسة عند كثرتها
  const labelEvery = sales.series.length > 14 ? 5 : 1

  return (
    <figure className="sales-chart">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`رسم تطور المبيعات في ${periodLabel}: الإجمالي ${formatCurrency(sales.total)}، ${formatGrowth(sales.growth)}`}
      >
        {gridValues.map((value) => {
          const y =
            PADDING.top + innerHeight - (value / maxValue) * innerHeight
          return (
            <g key={value}>
              <line
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y}
                y2={y}
                className="sales-chart-grid"
              />
              <text
                x={PADDING.left - 8}
                y={y + 4}
                textAnchor="end"
                className="sales-chart-axis"
              >
                {formatCompact(value)}
              </text>
            </g>
          )
        })}

        <path d={areaPath} className="sales-chart-area" />
        <path d={previousPath} className="sales-chart-line-previous" />
        <path d={currentPath} className="sales-chart-line-current" />

        {points.map((point, index) => (
          <circle
            key={sales.series[index].label + index}
            cx={point.x}
            cy={point.y}
            r={sales.series.length > 14 ? 2 : 3.5}
            className="sales-chart-point"
          >
            <title>
              {`${sales.series[index].label}: ${formatCurrency(sales.series[index].current)}`}
            </title>
          </circle>
        ))}

        {sales.series.map((point, index) =>
          index % labelEvery === 0 ? (
            <text
              key={`label-${index}`}
              x={points[index]?.x ?? PADDING.left}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="sales-chart-axis"
            >
              {point.label}
            </text>
          ) : null,
        )}
      </svg>

      <figcaption className="sales-chart-legend">
        <span>
          <span className="sales-chart-swatch is-current" aria-hidden />
          الفترة الحالية
        </span>
        <span>
          <span className="sales-chart-swatch is-previous" aria-hidden />
          الفترة السابقة
        </span>
      </figcaption>
    </figure>
  )
}

export default memo(SalesChart)
