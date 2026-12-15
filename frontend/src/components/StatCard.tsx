
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  variant?: 'blue' | 'green' | 'red'
  highlight?: boolean
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = 'blue',
  highlight = false,
}: StatCardProps) {
  return (
    <article className="dashboard-stat-card">
      <div className="dashboard-stat-content">
        <p className="dashboard-stat-title">{title}</p>

        <strong
          className={`dashboard-stat-value ${
            highlight ? 'dashboard-stat-highlight' : ''
          }`}
        >
          {value}
        </strong>

        <p className="dashboard-stat-description">
          {description}
        </p>
      </div>

      <span className={`dashboard-stat-icon ${variant}`}>
        <Icon size={20} strokeWidth={1.8} />
      </span>
    </article>
  )
}
