import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface DialogProps {
  title: string
  children: ReactNode
  onDismiss: () => void
}

export default function Dialog({ title, children, onDismiss }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={onDismiss}
      onClick={event => {
        if (event.target === event.currentTarget) onDismiss()
      }}>
      <div className="p-6">
        <header className="flex justify-between items-center gap-4 mb-5">
          <h2 id="dialog-title" className="text-lg font-bold">{title}</h2>
          <button aria-label="Đóng" onClick={onDismiss} className="p-1 hover:bg-slate-100">
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
