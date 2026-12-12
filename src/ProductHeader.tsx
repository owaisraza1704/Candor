import { useLayoutEffect, useRef, type MouseEventHandler } from 'react'
import { Check, ChevronRight, Layers2 } from 'lucide-react'
import type { CanvasRecord } from './model'
import './product-header.css'

type EditorHeader = {
  path: CanvasRecord[]
  onSelectCanvas: (id: string) => void
  onNavigate: MouseEventHandler<HTMLAnchorElement>
  saveState: 'saving' | 'saved' | 'failed'
}

const saveLabels = { saving: 'Saving…', saved: 'Saved locally', failed: 'Save failed' }

export default function ProductHeader({ editor }: { editor?: EditorHeader }) {
  const trailRef = useRef<HTMLOListElement>(null)
  const currentId = editor?.path.at(-1)?.id

  useLayoutEffect(() => {
    const trail = trailRef.current
    if (!trail) return

    const showCurrentCanvas = () => { trail.scrollLeft = trail.scrollWidth }
    showCurrentCanvas()
    const observer = new ResizeObserver(showCurrentCanvas)
    observer.observe(trail)
    return () => observer.disconnect()
  }, [currentId])

  return (
    <header className={`product-header${editor ? ' product-header-editor' : ''}`}>
      <div className="product-header-row">
        <a href="/" className="product-brand" aria-label="Candor home" onClick={editor?.onNavigate}>
          <span className="product-brand-mark" aria-hidden="true">c</span>
          Candor
        </a>
        <a
          href="/app"
          className="product-workspaces"
          aria-current={editor ? undefined : 'page'}
          onClick={editor?.onNavigate}
        >
          <Layers2 size={16} aria-hidden="true" />
          Workspaces
        </a>
        {editor && (
          <>
            <nav className="product-canvas-path" aria-label="Canvas path">
              <ol ref={trailRef}>
                {editor.path.map((canvas, index) => {
                  const isCurrent = canvas.id === currentId
                  const title = canvas.title.trim() || 'Untitled canvas'
                  return (
                    <li key={canvas.id}>
                      {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
                      {isCurrent
                        ? <span className="product-current-canvas" aria-current="location" title={title}>{title}</span>
                        : <button type="button" onClick={() => editor.onSelectCanvas(canvas.id)} title={title}>{title}</button>}
                    </li>
                  )
                })}
              </ol>
            </nav>
            <span className={`product-save product-save-${editor.saveState}`} role="status">
              {editor.saveState === 'saved' ? <Check size={14} aria-hidden="true" /> : <span className="product-save-dot" aria-hidden="true" />}
              {saveLabels[editor.saveState]}
            </span>
          </>
        )}
      </div>
    </header>
  )
}
