import { useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './canvas-drawers.css'

type CanvasDrawerProps = {
  id: string
  title: string
  tabLabel: string
  icon: ReactNode
  children: ReactNode
}

export default function CanvasDrawer({ id, title, tabLabel, icon, children }: CanvasDrawerProps) {
  const [open, setOpen] = useState(false)
  const toggleLabel = `${open ? 'Hide' : 'Show'} ${title.toLowerCase()}`

  return (
    <div className={`canvas-drawer${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="canvas-drawer-toggle"
        aria-expanded={open}
        aria-controls={id}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={() => setOpen((current) => !current)}
      >
        {icon}
        <span aria-hidden="true">{tabLabel}</span>
        {open ? <ChevronRight size={13} aria-hidden="true" /> : <ChevronLeft size={13} aria-hidden="true" />}
      </button>
      <section id={id} className="canvas-drawer-panel" aria-labelledby={`${id}-title`} inert={!open}>
        <h2 id={`${id}-title`}>{title}</h2>
        {children}
      </section>
    </div>
  )
}
