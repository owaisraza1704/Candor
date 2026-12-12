import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronRight, Circle, Eraser, Hand, Image as ImageIcon, Layers2, List, Minus, MousePointer2, Plus, Type, Undo2, Redo2, X } from 'lucide-react'
import { getStroke } from 'perfect-freehand'
import CanvasDrawer from './CanvasDrawer'
import Minimap from './Minimap'
import ProductHeader from './ProductHeader'
import { createId, defaultCanvas, getCanvasPath, getTextBoxTitle, recordCanvasVisit, screenToWorld, type Camera, type CanvasElement, type CanvasRecord, type Point, type Workspace } from './model'
import { loadWorkspace, saveWorkspace } from './storage'

type Tool = 'select' | 'pan' | 'text' | 'draw' | 'image' | 'canvas' | 'line' | 'arrow' | 'eraser'
type Edit = { canvases: CanvasRecord[]; elements: CanvasElement[] }
type TextBoxField = 'title' | 'text'
const palette = ['#30342b', '#aa6044', '#537768', '#7286a0', '#c3a04f']

export default function App({ rootId }: { rootId: string }) {
  const [workspace, setWorkspace] = useState<Workspace>({ canvases: [], elements: [] })
  const [activeId, setActiveId] = useState('')
  const [tool, setTool] = useState<Tool>('select')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 })
  const [history, setHistory] = useState<Edit[]>([])
  const [future, setFuture] = useState<Edit[]>([])
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [openError, setOpenError] = useState('')
  const savedWorkspace = useRef<Workspace | null>(null)
  const saveQueue = useRef(Promise.resolve())
  const initialFocus = useRef<CanvasElement | null>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: string; start: Point; origin: Point } | null>(null)
  const panRef = useRef<{ start: Point; camera: Camera } | null>(null)
  const strokeRef = useRef<Point[] | null>(null)
  const [liveStroke, setLiveStroke] = useState<Point[] | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadWorkspace(rootId).then(async (saved) => {
      if (cancelled) return
      if (!saved) {
        setOpenError('This workspace could not be found on this device.')
        return
      }
      const query = new URLSearchParams(window.location.search)
      const target = saved.canvases.find((canvas) => canvas.id === query.get('canvas')) ?? saved.canvases[0]
      const item = saved.elements.find((entry) => entry.id === query.get('item') && entry.canvasId === target.id)
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      let opened = saved
      if (navigation?.type !== 'reload') {
        const now = Date.now()
        opened = {
          canvases: saved.canvases.map((canvas) => canvas.id === rootId || canvas.id === target.id ? recordCanvasVisit(canvas, now) : canvas),
          elements: saved.elements,
        }
        await saveWorkspace(opened, saved)
      }
      if (cancelled) return
      savedWorkspace.current = opened
      initialFocus.current = item ?? null
      setWorkspace(opened)
      setActiveId(target.id)
      setCamera(target.camera)
    }).catch(() => { if (!cancelled) setOpenError('Local storage could not be opened.') })
    return () => { cancelled = true }
  }, [rootId])

  const persistWorkspace = useCallback((next: Workspace) => {
    const save = saveQueue.current.catch(() => {}).then(async () => {
      const previous = savedWorkspace.current
      if (!previous || previous === next) return
      await saveWorkspace(next, previous)
      savedWorkspace.current = next
    })
    saveQueue.current = save
    return save
  }, [])

  useEffect(() => {
    if (!workspace.canvases.length || workspace === savedWorkspace.current) return
    setSaving(true)
    const save = () => {
      void persistWorkspace(workspace).then(() => {
        setSaving(false)
        setSaveFailed(false)
      }).catch(() => {
        setSaving(false)
        setSaveFailed(true)
        setNotice('Candor could not save this change. Check available browser storage.')
      })
    }
    const timer = window.setTimeout(save, 250)
    const saveWhenHidden = () => { if (document.hidden) save() }
    document.addEventListener('visibilitychange', saveWhenHidden)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', saveWhenHidden)
    }
  }, [workspace, persistWorkspace])

  const followLink = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const href = event.currentTarget.href
    try {
      await persistWorkspace(workspace)
      window.location.assign(href)
    } catch {
      setSaveFailed(true)
      setNotice('Candor could not save your changes before leaving.')
    }
  }

  const activeCanvas = workspace.canvases.find((canvas) => canvas.id === activeId)
  const path = useMemo(() => getCanvasPath(workspace.canvases, activeId), [workspace.canvases, activeId])
  const elements = useMemo(() => workspace.elements.filter((element) => element.canvasId === activeId).sort((a, b) => a.zIndex - b.zIndex), [workspace.elements, activeId])
  const selected = workspace.elements.find((element) => element.id === selectedId)

  const remember = useCallback(() => {
    setHistory((stack) => [...stack.slice(-49), { canvases: workspace.canvases, elements: workspace.elements }])
    setFuture([])
  }, [workspace])

  const changeElements = (update: (elements: CanvasElement[]) => CanvasElement[]) => {
    remember()
    setWorkspace((current) => ({ ...current, elements: update(current.elements), canvases: current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: Date.now() } : canvas) }))
  }

  const updateCanvas = (id: string, update: (canvas: CanvasRecord) => CanvasRecord) => {
    setWorkspace((current) => ({ ...current, canvases: current.canvases.map((canvas) => canvas.id === id ? update(canvas) : canvas) }))
  }

  const enterCanvas = (id: string) => {
    const target = workspace.canvases.find((canvas) => canvas.id === id)
    if (!target || id === activeId) return
    const now = Date.now()
    setWorkspace((current) => ({ ...current, canvases: current.canvases.map((canvas) => {
      if (canvas.id === activeId) return { ...canvas, camera }
      return canvas.id === id && id !== rootId ? recordCanvasVisit(canvas, now) : canvas
    }) }))
    setActiveId(id)
    setCamera(target.camera)
    setSelectedId(null)
  }

  const exitCanvas = () => {
    if (!activeCanvas?.parentId) return
    enterCanvas(activeCanvas.parentId)
  }

  const worldAt = (event: React.PointerEvent) => {
    const rect = viewportRef.current!.getBoundingClientRect()
    return screenToWorld({ x: event.clientX - rect.left, y: event.clientY - rect.top }, camera)
  }

  const addText = (point: Point) => {
    const element: CanvasElement = { id: createId(), canvasId: activeId, type: 'text', x: point.x, y: point.y, width: 260, height: 120, title: '', text: '', color: '#34372e', zIndex: Date.now() }
    changeElements((all) => [...all, element])
    setSelectedId(element.id)
    setTool('select')
  }

  const updateTextBox = (id: string, field: TextBoxField, value: string) => {
    setWorkspace((current) => ({
      ...current,
      elements: current.elements.map((item) => item.id === id ? { ...item, [field]: value } : item),
      canvases: current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: Date.now() } : canvas),
    }))
  }

  const addChild = (point: Point) => {
    const child: CanvasRecord = { ...defaultCanvas(), parentId: activeId, title: 'Untitled canvas', background: activeCanvas?.background ?? '#f4f3ef', pattern: activeCanvas?.pattern ?? 'dots' }
    const element: CanvasElement = { id: createId(), canvasId: activeId, type: 'canvas', childCanvasId: child.id, title: child.title, x: point.x, y: point.y, width: 300, height: 210, zIndex: Date.now() }
    remember()
    setWorkspace((current) => ({ ...current, canvases: [...current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: child.createdAt } : canvas), child], elements: [...current.elements, element] }))
    setSelectedId(element.id)
    setTool('select')
  }

  const addImage = async (file: File, point: Point) => {
    const imageUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Image could not be loaded'))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    const image = new Image()
    image.src = imageUrl
    await image.decode()
    const width = Math.min(image.naturalWidth, 420)
    const element: CanvasElement = { id: createId(), canvasId: activeId, type: 'image', x: point.x, y: point.y, width, height: width * image.naturalHeight / image.naturalWidth, imageUrl, title: file.name, zIndex: Date.now() }
    changeElements((all) => [...all, element])
    setSelectedId(element.id)
    setTool('select')
  }

  const revealElement = useCallback((element: CanvasElement) => {
    const rect = viewportRef.current?.getBoundingClientRect()
    if (rect) setCamera((view) => ({ ...view, x: rect.width / 2 - (element.x + element.width / 2) * view.zoom, y: rect.height / 2 - (element.y + element.height / 2) * view.zoom }))
    setSelectedId(null)
    setHighlightedId(element.id)
    window.setTimeout(() => setHighlightedId((id) => id === element.id ? null : id), 1400)
  }, [])

  useLayoutEffect(() => {
    const item = initialFocus.current
    if (!item || item.canvasId !== activeId) return
    initialFocus.current = null
    revealElement(item)
  }, [activeId, revealElement])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const point = worldAt(event)
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-element-id]')
    const id = target?.dataset.elementId
    if (tool === 'text') {
      if (!id) {
        event.preventDefault()
        addText(point)
      }
      return
    }
    if (tool === 'canvas') { if (!id) addChild(point); return }
    if (tool === 'draw') {
      strokeRef.current = [point]
      setLiveStroke([point])
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    if (tool === 'eraser' && id) { changeElements((all) => all.filter((element) => element.id !== id)); setSelectedId(null); return }
    if ((tool === 'pan') && !id) {
      panRef.current = { start: { x: event.clientX, y: event.clientY }, camera }
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    if (id) {
      const element = workspace.elements.find((entry) => entry.id === id)
      setSelectedId(id)
      if (element && (tool === 'select' || tool === 'pan')) {
        remember()
        dragRef.current = { id, start: point, origin: { x: element.x, y: element.y } }
        target?.setPointerCapture(event.pointerId)
      }
    } else setSelectedId(null)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (panRef.current) {
      const pan = panRef.current
      setCamera((current) => ({ ...current, x: pan.camera.x + event.clientX - pan.start.x, y: pan.camera.y + event.clientY - pan.start.y }))
    } else if (dragRef.current) {
      const drag = dragRef.current
      const point = worldAt(event)
      setWorkspace((current) => ({ ...current, elements: current.elements.map((element) => element.id === drag.id ? { ...element, x: drag.origin.x + point.x - drag.start.x, y: drag.origin.y + point.y - drag.start.y } : element) }))
    } else if (strokeRef.current) {
      const next = [...strokeRef.current, worldAt(event)]
      strokeRef.current = next
      setLiveStroke(next)
    }
  }

  const onPointerUp = () => {
    if (dragRef.current) {
      setWorkspace((current) => ({ ...current, canvases: current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: Date.now() } : canvas) }))
    }
    if (strokeRef.current?.length) {
      const points = strokeRef.current
      const xs = points.map((point) => point.x), ys = points.map((point) => point.y)
      const minX = Math.min(...xs), minY = Math.min(...ys)
      changeElements((all) => [...all, { id: createId(), canvasId: activeId, type: 'stroke', x: minX, y: minY, width: Math.max(...xs) - minX || 1, height: Math.max(...ys) - minY || 1, points: points.map((point) => ({ x: point.x - minX, y: point.y - minY })), color: '#547768', zIndex: Date.now() }])
    }
    dragRef.current = null
    panRef.current = null
    strokeRef.current = null
    setLiveStroke(null)
  }

  const onWheel = (event: WheelEvent) => {
    const target = event.target
    if (target instanceof HTMLTextAreaElement && target === document.activeElement && target.scrollHeight > target.clientHeight) return
    event.preventDefault()
    const rect = viewportRef.current!.getBoundingClientRect()
    const cursor = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    const factor = Math.exp(-event.deltaY * 0.0015)
    const nextZoom = Math.min(4, Math.max(0.2, camera.zoom * factor))
    if (camera.zoom <= 0.25 && event.deltaY > 0 && activeCanvas?.parentId) { exitCanvas(); return }
    const world = screenToWorld(cursor, camera)
    const next = { x: cursor.x - world.x * nextZoom, y: cursor.y - world.y * nextZoom, zoom: nextZoom }
    if (nextZoom >= 3.5 && event.deltaY < 0) {
      const child = elements.find((element) => element.type === 'canvas' && element.childCanvasId && pointInside(world, element))
      if (child?.childCanvasId) { enterCanvas(child.childCanvasId); return }
    }
    setCamera(next)
  }

  const wheelHandler = useRef(onWheel)
  wheelHandler.current = onWheel
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const handleWheel = (event: WheelEvent) => wheelHandler.current(event)
    viewport.addEventListener('wheel', handleWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', handleWheel)
  }, [activeId])

  useEffect(() => { setZoom(camera.zoom); if (activeCanvas) updateCanvas(activeId, (canvas) => ({ ...canvas, camera })) }, [camera.x, camera.y, camera.zoom])

  const restoreEdit = (edit: Edit) => {
    const currentCanvases = new Map(workspace.canvases.map((canvas) => [canvas.id, canvas]))
    const restoredIds = new Set(edit.canvases.map((canvas) => canvas.id))
    const target = path.filter((canvas) => restoredIds.has(canvas.id)).at(-1)
    const now = Date.now()
    setWorkspace({
      canvases: edit.canvases.map((canvas) => {
        const current = currentCanvases.get(canvas.id)
        if (!current) return canvas
        return { ...canvas, camera: current.camera, modifiedAt: canvas.id === target?.id ? now : current.modifiedAt, lastVisitedAt: current.lastVisitedAt, visitCount: current.visitCount, visits: current.visits }
      }),
      elements: edit.elements,
    })
    if (target && target.id !== activeId) {
      setActiveId(target.id)
      setCamera(target.camera)
      setSelectedId(null)
    }
  }

  const undo = () => {
    const previous = history.at(-1)
    if (!previous) return
    setFuture((stack) => [...stack, { canvases: workspace.canvases, elements: workspace.elements }])
    setHistory((stack) => stack.slice(0, -1))
    restoreEdit(previous)
  }
  const redo = () => {
    const next = future.at(-1)
    if (!next) return
    setHistory((stack) => [...stack, { canvases: workspace.canvases, elements: workspace.elements }])
    setFuture((stack) => stack.slice(0, -1))
    restoreEdit(next)
  }

  if (openError) return <main className="loading"><div><p>{openError}</p><a href="/app">Back to workspaces</a></div></main>
  if (!activeCanvas) return <main className="loading">Opening Candor…</main>

  return <main className="app-shell">
    <ProductHeader editor={{
      path,
      onSelectCanvas: enterCanvas,
      onNavigate: followLink,
      saveState: saveFailed ? 'failed' : saving ? 'saving' : 'saved',
    }} />
    <section className="workspace">
      <div className={`canvas-area ${activeCanvas.pattern === 'dots' ? 'pattern-dots' : activeCanvas.pattern === 'grid' ? 'pattern-grid' : ''}`} style={{ backgroundColor: activeCanvas.background }} ref={viewportRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="world" style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})` }}>
          {elements.map((element) => (
            <CanvasItem
              key={element.id}
              element={element}
              child={workspace.canvases.find((canvas) => canvas.id === element.childCanvasId)}
              selected={selectedId === element.id || highlightedId === element.id}
              onSelect={() => setSelectedId(element.id)}
              onTextBoxChange={(field, value) => updateTextBox(element.id, field, value)}
              onEnter={() => element.childCanvasId && enterCanvas(element.childCanvasId)}
            />
          ))}
          {liveStroke && <svg className="live-drawing" style={{ width: 1, height: 1 }}><path d={strokePath(liveStroke)} /></svg>}
        </div>
        <div className="bottom-left"><button className="back-pill" disabled={!activeCanvas.parentId} onClick={exitCanvas}><ArrowLeft size={15} /> Parent</button><span className="canvas-meta">{elements.length} {elements.length === 1 ? 'item' : 'items'}</span></div>
        <div className="zoom-controls"><button className="icon-button" onClick={() => setCamera((value) => ({ ...value, zoom: Math.max(0.2, value.zoom / 1.15) }))}><Minus size={15} /></button><span>{Math.round(zoom * 100)}%</span><button className="icon-button" onClick={() => setCamera((value) => ({ ...value, zoom: Math.min(4, value.zoom * 1.15) }))}><Plus size={15} /></button></div>
      </div>
      <aside className="canvas-edge-drawers" aria-label="Canvas side panels">
        <Minimap viewportRef={viewportRef} elements={elements} camera={camera} onNavigate={setCamera} />
        <ElementIndex elements={elements} workspaceElements={workspace.elements} onPick={revealElement} />
      </aside>
    </section>
    <div className="toolbar-wrap"><div className="toolbar">{([['select', MousePointer2, 'Select'], ['pan', Hand, 'Pan'], ['canvas', Layers2, 'Canvas'], ['text', Type, 'Text'], ['draw', Circle, 'Draw'], ['image', ImageIcon, 'Image'], ['line', Minus, 'Line'], ['arrow', ArrowUpRight, 'Arrow'], ['eraser', Eraser, 'Erase']] as const).map(([key, Icon, label]) => <button className={`tool-button ${tool === key ? 'active' : ''}`} key={key} title={label} aria-label={label} onClick={() => { setTool(key); if (key === 'image') document.getElementById('image-picker')?.click() }}><Icon size={17} /></button>)}<span className="tool-divider" /><button className="tool-button" title="Undo" onClick={undo} disabled={!history.length}><Undo2 size={17} /></button><button className="tool-button" title="Redo" onClick={redo} disabled={!future.length}><Redo2 size={17} /></button><input id="image-picker" type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void addImage(file, screenToWorld({ x: 180, y: 150 }, camera)); event.currentTarget.value = '' }} /></div><span className="toolbar-hint">{tool === 'select' ? 'Arrange your thoughts' : `${tool[0].toUpperCase()}${tool.slice(1)} tool`}</span></div>
    {selected && (
      <div className="format-popover">
        <div className="panel-heading">
          <span>{selected.type === 'canvas' ? 'Canvas' : selected.type === 'text' ? 'Text' : 'Style'}</span>
          <button className="icon-button small" onClick={() => {
            changeElements((all) => all.filter((element) => element.id !== selected.id))
            setSelectedId(null)
          }}><Eraser size={14} /></button>
        </div>
        {selected.type === 'canvas' ? (
          <input className="title-input" value={selected.title ?? ''} onChange={(event) => {
            const title = event.target.value
            setWorkspace((current) => ({
              ...current,
              elements: current.elements.map((element) => element.id === selected.id ? { ...element, title } : element),
              canvases: current.canvases.map((canvas) => canvas.id === selected.childCanvasId ? { ...canvas, title, modifiedAt: Date.now() } : canvas),
            }))
          }} />
        ) : (
          <div className="swatches">
            {palette.map((color) => <button key={color} style={{ backgroundColor: color }} onClick={() => changeElements((all) => all.map((element) => element.id === selected.id ? { ...element, color } : element))} />)}
          </div>
        )}
      </div>
    )}
    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={14} /></button></div>}
  </main>
}

function pointInside(point: Point, item: CanvasElement) { return point.x >= item.x && point.x <= item.x + item.width && point.y >= item.y && point.y <= item.y + item.height }
function strokePath(points: Point[]) { if (!points.length) return ''; return `M ${points.map((point) => `${point.x} ${point.y}`).join(' L ')}` }
function outlinePath(points: Point[]) {
  const outline = getStroke(points, { size: 3, thinning: 0.45, smoothing: 0.6, streamline: 0.45 })
  return outline.length ? `M ${outline.map((point) => `${point[0]} ${point[1]}`).join(' L ')} Z` : ''
}

function CanvasItem({ element, child, selected, onSelect, onTextBoxChange, onEnter }: {
  element: CanvasElement
  child?: CanvasRecord
  selected: boolean
  onSelect: () => void
  onTextBoxChange: (field: TextBoxField, value: string) => void
  onEnter: () => void
}) {
  const style = { left: element.x, top: element.y, width: element.width, height: element.height, zIndex: element.zIndex, color: element.color } as const
  if (element.type === 'text') return (
    <div data-element-id={element.id} className={`canvas-item text-card ${selected ? 'selected' : ''}`} style={style} onClick={(event) => {
      if (event.target === event.currentTarget) onSelect()
    }}>
      <input
        type="text"
        aria-label="Text box title"
        placeholder="Title"
        value={element.title ?? ''}
        autoFocus={selected}
        onChange={(event) => onTextBoxChange('title', event.target.value)}
        onPointerDown={(event) => event.stopPropagation()}
      />
      <textarea
        aria-label="Text box content"
        value={element.text ?? ''}
        placeholder="A thought, a question, a beginning…"
        onChange={(event) => onTextBoxChange('text', event.target.value)}
        onPointerDown={(event) => event.stopPropagation()}
      />
    </div>
  )
  if (element.type === 'image') return <div data-element-id={element.id} className={`canvas-item image-card ${selected ? 'selected' : ''}`} style={style} onClick={onSelect}><img src={element.imageUrl} alt={element.title ?? ''} draggable="false" /><span>{element.title}</span></div>
  if (element.type === 'canvas') return <div data-element-id={element.id} className={`canvas-item child-card ${selected ? 'selected' : ''}`} style={style} onClick={onSelect} onDoubleClick={onEnter}><div className="child-preview" style={{ backgroundColor: child?.background ?? '#f4f3ef' }}><div className="preview-dots" />{child && <span className="preview-name">{child.title}</span>}<span className="preview-enter"><ArrowUpRight size={15} /></span></div><div className="child-caption"><span>{element.title || child?.title || 'Untitled canvas'}</span><ChevronRight size={14} /></div></div>
  if (element.type === 'stroke') return <svg data-element-id={element.id} className={`canvas-item vector-item ${selected ? 'selected' : ''}`} style={style} viewBox={`0 0 ${Math.max(1, element.width)} ${Math.max(1, element.height)}`} onClick={onSelect}><path d={outlinePath(element.points ?? [])} fill={element.color ?? '#547768'} /></svg>
  return <svg data-element-id={element.id} className={`canvas-item vector-item ${selected ? 'selected' : ''}`} style={style} viewBox={`0 0 ${element.width} ${element.height}`} onClick={onSelect}><line x1="0" y1="0" x2={element.width} y2={element.height} stroke={element.color ?? '#a35e45'} strokeWidth="2" markerEnd={element.type === 'arrow' ? 'url(#arrowhead)' : undefined} /><defs><marker id="arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="#a35e45" strokeWidth="1.5" /></marker></defs></svg>
}

const indexGroups: { title: string; kinds: CanvasElement['type'][] }[] = [
  { title: 'Sub-canvases', kinds: ['canvas'] },
  { title: 'Text boxes', kinds: ['text'] },
  { title: 'Images', kinds: ['image'] },
  { title: 'Drawings & lines', kinds: ['stroke', 'line', 'arrow'] },
]

const elementKindLabels = {
  canvas: 'Sub-canvas', text: 'Text box', image: 'Image', stroke: 'Drawing', line: 'Line', arrow: 'Arrow',
}

function labelIndexEntries(elements: CanvasElement[]) {
  const counts = { stroke: 0, line: 0, arrow: 0 }

  return elements.map((element) => {
    const { type } = element
    const kind = elementKindLabels[type]
    if (type === 'text') return { element, kind, label: getTextBoxTitle(element) }
    let fallback: string
    if (type === 'stroke' || type === 'line' || type === 'arrow') {
      counts[type] += 1
      fallback = `${kind} ${counts[type]}`
    } else {
      fallback = type === 'canvas' ? 'Untitled canvas' : 'Untitled image'
    }
    return { element, kind, label: element.title?.trim() || element.text?.trim() || fallback }
  })
}

function ElementIndex({ elements, workspaceElements, onPick }: {
  elements: CanvasElement[]
  workspaceElements: CanvasElement[]
  onPick: (item: CanvasElement) => void
}) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const entries = labelIndexEntries(elements)

  function toggleChild(id: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <CanvasDrawer id="canvas-element-index" title="Element index" icon={<List size={16} aria-hidden="true" />}>
      {indexGroups.map(({ title, kinds }) => {
        const group = entries.filter(({ element }) => kinds.includes(element.type))

        return (
          <section className="element-index-group" key={title}>
            <h3>{title} <span>{group.length}</span></h3>
            {group.length > 0 && (
              <ul>
                {group.map(({ element, label }) => {
                  const childId = element.type === 'canvas' ? element.childCanvasId : undefined
                  const isExpanded = Boolean(childId && expanded.has(element.id))
                  const childEntries = isExpanded
                    ? labelIndexEntries(workspaceElements.filter((item) => item.canvasId === childId).sort((a, b) => a.zIndex - b.zIndex))
                    : []

                  return (
                    <li key={element.id}>
                      <div className="element-index-row">
                        {childId && (
                          <button
                            type="button"
                            className="element-index-disclosure"
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
                            onClick={() => toggleChild(element.id)}
                          >
                            <ChevronRight size={14} aria-hidden="true" />
                          </button>
                        )}
                        <button type="button" title={label} onClick={() => onPick(element)}>{label}</button>
                      </div>
                      {isExpanded && (
                        <ul className="element-index-preview" aria-label={`Contents of ${label}`}>
                          {childEntries.length ? childEntries.map(({ element: item, label: itemLabel, kind }) => (
                            <li key={item.id}><span title={itemLabel}>{itemLabel}</span><small>{kind}</small></li>
                          )) : <li>No elements yet</li>}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </CanvasDrawer>
  )
}
