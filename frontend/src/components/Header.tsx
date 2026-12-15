import type { ReactNode } from 'react'

interface HeaderProps {
  title: string
  description?: string
  action?: ReactNode
}

export default function Header({
  title,
  description,
  action,
}: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1>{title}</h1>

        {description && (
          <p className="subtitle">{description}</p>
        )}
      </div>

      {action && <div>{action}</div>}
    </header>
  )
}