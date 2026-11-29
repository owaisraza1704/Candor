import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Circle, Eraser, FileDown, FileUp, Hand, Image as ImageIcon, Layers2, Minus, MousePointer2, Plus, Search, Square, Type, Undo2, Redo2, X } from 'lucide-react'
import { getStroke } from 'perfect-freehand'
import { createId, defaultCanvas, getCanvasPath, screenToWorld, type Camera, type CanvasElement, type CanvasRecord, type Point, type Workspace } from './model'
import { database, loadWorkspace, saveWorkspace } from './storage'

type Tool = 'select' | 'pan' | 'text' | 'draw' | 'image' | 'canvas' | 'line' | 'arrow' | 'eraser'
type Edit = { canvases: CanvasRecord[]; elements: CanvasElement[] }
const palette = ['#30342b', '#aa6044', '#537768', '#7286a0', '#c3a04f']

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>({ canvases: [], elements: [] })
  const [activeId, setActiveId] = useState('')
  const [tool, setTool] = useState<Tool>('select')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(true)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(1)
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 })
  const [history, setHistory] = useState<Edit[]>([])
  const [future, setFuture] = useState<Edit[]>([])
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: string; start: Point; origin: Point } | null>(null)
  const panRef = useRef<{ start: Point; camera: Camera } | null>(null)
  const strokeRef = useRef<Point[] | null>(null)
  const [liveStroke, setLiveStroke] = useState<Point[] | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadWorkspace().then(async (saved) => {
      if (cancelled) return
      let canvases = saved.canvases
      if (!canvases.length) {
        const root = defaultCanvas()
        canvases = [root]
        await database.canvases.put(root)
      }
      const root = canvases.find((canvas) => !canvas.parentId) ?? canvases[0]
      setWorkspace({ ...saved, canvases })
      setActiveId(root.id)
      setCamera(root.camera)
    }).catch(() => setNotice('Local storage could not be opened. Try a supported browser window.'))
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!workspace.canvases.length) return
    setSaving(true)
    const timer = window.setTimeout(() => {
      void saveWorkspace(workspace.canvases, workspace.elements).then(() => setSaving(false)).catch(() => {
        setSaving(false)
        setNotice('Candor could not save this change. Check available browser storage.')
      })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [workspace])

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
    if (!target) return
    const now = Date.now()
    setWorkspace((current) => ({ ...current, canvases: current.canvases.map((canvas) => canvas.id === id ? { ...canvas, lastVisitedAt: now, visitCount: canvas.visitCount + 1, visits: [...canvas.visits, now] } : canvas) }))
    setActiveId(id)
    setCamera(target.camera)
    setSelectedId(null)
    setDashboardOpen(false)
  }

  const exitCanvas = () => {
    if (!activeCanvas?.parentId) return
    const parent = workspace.canvases.find((canvas) => canvas.id === activeCanvas.parentId)
    if (parent) {
      updateCanvas(activeCanvas.id, (canvas) => ({ ...canvas, camera }))
      setActiveId(parent.id)
      setCamera(parent.camera)
      setSelectedId(null)
    }
  }

  const navigateToCanvas = (id: string) => {
    if (!id || id === activeId) return
    const nextPath = getCanvasPath(workspace.canvases, id)
    if (nextPath.some((canvas) => canvas.id === activeId)) {
      updateCanvas(activeId, (canvas) => ({ ...canvas, camera }))
      const target = workspace.canvases.find((canvas) => canvas.id === id)
      setActiveId(id)
      if (target) setCamera(target.camera)
      return
    }
    enterCanvas(id)
  }

  const worldAt = (event: React.PointerEvent) => {
    const rect = viewportRef.current!.getBoundingClientRect()
    return screenToWorld({ x: event.clientX - rect.left, y: event.clientY - rect.top }, camera)
  }

  const addText = (point: Point) => {
    const element: CanvasElement = { id: createId(), canvasId: activeId, type: 'text', x: point.x, y: point.y, width: 260, height: 120, text: '', color: '#34372e', zIndex: Date.now() }
    changeElements((all) => [...all, element])
    setSelectedId(element.id)
    setTool('select')
  }

  const addChild = (point: Point) => {
    const child: CanvasRecord = { ...defaultCanvas(), parentId: activeId, title: 'Untitled canvas', background: activeCanvas?.background ?? '#f4f3ef', pattern: activeCanvas?.pattern ?? 'dots' }
    const element: CanvasElement = { id: createId(), canvasId: activeId, type: 'canvas', childCanvasId: child.id, title: child.title, x: point.x, y: point.y, width: 300, height: 210, zIndex: Date.now() }
    remember()
    setWorkspace((current) => ({ ...current, canvases: [...current.canvases, child], elements: [...current.elements, element] }))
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

  const focusElement = (element: CanvasElement) => {
    if (element.canvasId !== activeId) enterCanvas(element.canvasId)
    const rect = viewportRef.current?.getBoundingClientRect()
    if (rect) setCamera({ ...camera, x: rect.width / 2 - (element.x + element.width / 2) * camera.zoom, y: rect.height / 2 - (element.y + element.height / 2) * camera.zoom })
    setSelectedId(element.id)
    window.setTimeout(() => setSelectedId((id) => id === element.id ? null : id), 1400)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const point = worldAt(event)
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-element-id]')
    const id = target?.dataset.elementId
    if (tool === 'text') { if (!id) addText(point); return }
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

  const undo = () => {
    const previous = history.at(-1)
    if (!previous) return
    setFuture((stack) => [...stack, { canvases: workspace.canvases, elements: workspace.elements }])
    setHistory((stack) => stack.slice(0, -1))
    setWorkspace(previous)
  }
  const redo = () => {
    const next = future.at(-1)
    if (!next) return
    setHistory((stack) => [...stack, { canvases: workspace.canvases, elements: workspace.elements }])
    setFuture((stack) => stack.slice(0, -1))
    setWorkspace(next)
  }

  const exportWorkspace = async () => {
    const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...workspace })
    const savePicker = (window as Window & { showSaveFilePicker?: (options: unknown) => Promise<FileSystemFileHandle> }).showSaveFilePicker
    const handle = await savePicker?.({ suggestedName: 'candor-workspace.json', types: [{ description: 'Candor workspace', accept: { 'application/json': ['.json'] } }] }).catch(() => undefined)
    if (handle) { const writable = await handle.createWritable(); await writable.write(new Blob([payload], { type: 'application/json' })); await writable.close() }
    else { const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([payload], { type: 'application/json' })); link.download = 'candor-workspace.json'; link.click(); URL.revokeObjectURL(link.href) }
  }
  const importWorkspace = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Workspace & { version?: number }
      if (parsed.version !== 1 || !Array.isArray(parsed.canvases) || !Array.isArray(parsed.elements) || !parsed.canvases.some((canvas) => !canvas.parentId) || parsed.elements.some((element) => !parsed.canvases.some((canvas) => canvas.id === element.canvasId))) throw new Error('Invalid workspace')
      await saveWorkspace(parsed.canvases, parsed.elements)
      setWorkspace({ canvases: parsed.canvases, elements: parsed.elements })
      const root = parsed.canvases.find((canvas) => !canvas.parentId)!
      setActiveId(root.id); setCamera(root.camera); setNotice('Workspace imported')
    } catch { setNotice('That file is not a valid Candor workspace.') }
  }

  if (!activeCanvas) return <main className="loading">Opening Candor…</main>
  const searchQuery = query.trim().toLowerCase()
  const searchResults = searchQuery ? workspace.elements.filter((element) => `${element.title ?? ''} ${element.text ?? ''}`.toLowerCase().includes(searchQuery)).slice(0, 30) : []
  const sortedRecent = [...workspace.canvases].filter((canvas) => canvas.lastVisitedAt).sort((a, b) => (b.lastVisitedAt ?? 0) - (a.lastVisitedAt ?? 0)).slice(0, 5)
  const frequent = [...workspace.canvases].sort((a, b) => b.visitCount - a.visitCount).slice(0, 5)
  const stale = [...workspace.canvases].filter((canvas) => canvas.lastVisitedAt).sort((a, b) => (a.lastVisitedAt ?? 0) - (b.lastVisitedAt ?? 0)).slice(0, 5)

  return <main className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setDashboardOpen(true)} aria-label="Open workspace dashboard"><span className="brand-mark">c</span><span>Candor</span></button>
      <div className="breadcrumbs">{path.map((canvas, index) => <span className="crumb-wrap" key={canvas.id}>{index > 0 && <ChevronRight size={13} />}<button className={index === path.length - 1 ? 'crumb current' : 'crumb'} onClick={() => navigateToCanvas(canvas.id)}>{canvas.title}</button></span>)}</div>
      <div className="top-actions"><span className="save-state"><span className="save-dot" />{saving ? 'Saving' : 'Saved locally'}</span><button className="icon-button" title="Open index" onClick={() => setIndexOpen((open) => !open)}><Search size={17} /></button><button className="icon-button" title="Dashboard" onClick={() => setDashboardOpen(true)}><Layers2 size={17} /></button><button className="text-button" onClick={() => void exportWorkspace()}><FileDown size={15} /> Export</button><label className="text-button import-button"><FileUp size={15} /> Import<input type="file" accept=".json,application/json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importWorkspace(file); event.currentTarget.value = '' }} /></label></div>
    </header>
    <section className="workspace">
      <div className={`canvas-area ${activeCanvas.pattern === 'dots' ? 'pattern-dots' : activeCanvas.pattern === 'grid' ? 'pattern-grid' : ''}`} style={{ backgroundColor: activeCanvas.background }} ref={viewportRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="world" style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})` }}>
          {elements.map((element) => <CanvasItem key={element.id} element={element} child={workspace.canvases.find((canvas) => canvas.id === element.childCanvasId)} selected={selectedId === element.id} onSelect={() => setSelectedId(element.id)} onTextChange={(text) => setWorkspace((current) => ({ ...current, elements: current.elements.map((item) => item.id === element.id ? { ...item, text } : item), canvases: current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: Date.now() } : canvas) }))} onEnter={() => element.childCanvasId && enterCanvas(element.childCanvasId)} />)}
          {liveStroke && <svg className="live-drawing" style={{ width: 1, height: 1 }}><path d={strokePath(liveStroke)} /></svg>}
        </div>
        {indexOpen && <aside className="index-panel"><div className="panel-heading"><span>On this canvas</span><button className="icon-button small" onClick={() => setIndexOpen(false)}><X size={15} /></button></div><IndexGroup title="Canvases" items={elements.filter((item) => item.type === 'canvas')} onPick={focusElement} /><IndexGroup title="Text" items={elements.filter((item) => item.type === 'text')} onPick={focusElement} /><IndexGroup title="Images" items={elements.filter((item) => item.type === 'image')} onPick={focusElement} /><IndexGroup title="Drawings & lines" items={elements.filter((item) => ['stroke', 'line', 'arrow'].includes(item.type))} onPick={focusElement} /></aside>}
        {mapOpen && <Minimap elements={elements} camera={camera} onNavigate={(next) => setCamera(next)} />}
        <div className="bottom-left"><button className="back-pill" disabled={!activeCanvas.parentId} onClick={exitCanvas}><ArrowLeft size={15} /> Parent</button><span className="canvas-meta">{elements.length} {elements.length === 1 ? 'item' : 'items'}</span></div>
        <div className="zoom-controls"><button className="icon-button" onClick={() => setCamera((value) => ({ ...value, zoom: Math.max(0.2, value.zoom / 1.15) }))}><Minus size={15} /></button><span>{Math.round(zoom * 100)}%</span><button className="icon-button" onClick={() => setCamera((value) => ({ ...value, zoom: Math.min(4, value.zoom * 1.15) }))}><Plus size={15} /></button><button className="icon-button" title="Toggle minimap" onClick={() => setMapOpen((open) => !open)}><Square size={14} /></button></div>
      </div>
    </section>
    <div className="toolbar-wrap"><div className="toolbar">{([['select', MousePointer2, 'Select'], ['pan', Hand, 'Pan'], ['canvas', Layers2, 'Canvas'], ['text', Type, 'Text'], ['draw', Circle, 'Draw'], ['image', ImageIcon, 'Image'], ['line', Minus, 'Line'], ['arrow', ArrowUpRight, 'Arrow'], ['eraser', Eraser, 'Erase']] as const).map(([key, Icon, label]) => <button className={`tool-button ${tool === key ? 'active' : ''}`} key={key} title={label} aria-label={label} onClick={() => { setTool(key); if (key === 'image') document.getElementById('image-picker')?.click() }}><Icon size={17} /></button>)}<span className="tool-divider" /><button className="tool-button" title="Undo" onClick={undo} disabled={!history.length}><Undo2 size={17} /></button><button className="tool-button" title="Redo" onClick={redo} disabled={!future.length}><Redo2 size={17} /></button><input id="image-picker" type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void addImage(file, screenToWorld({ x: 180, y: 150 }, camera)); event.currentTarget.value = '' }} /></div><span className="toolbar-hint">{tool === 'select' ? 'Arrange your thoughts' : `${tool[0].toUpperCase()}${tool.slice(1)} tool`}</span></div>
    {selected && <div className="format-popover"><div className="panel-heading"><span>{selected.type === 'canvas' ? 'Canvas' : selected.type === 'text' ? 'Text' : 'Style'}</span><button className="icon-button small" onClick={() => { changeElements((all) => all.filter((element) => element.id !== selected.id)); setSelectedId(null) }}><Eraser size={14} /></button></div>{selected.type === 'text' ? <><input className="title-input" value={selected.text ?? ''} autoFocus placeholder="Write a thought…" onChange={(event) => setWorkspace((current) => ({ ...current, elements: current.elements.map((element) => element.id === selected.id ? { ...element, text: event.target.value } : element) }))} /><div className="swatches">{palette.map((color) => <button key={color} style={{ backgroundColor: color }} onClick={() => changeElements((all) => all.map((element) => element.id === selected.id ? { ...element, color } : element))} />)}</div></> : selected.type === 'canvas' ? <input className="title-input" value={selected.title ?? ''} onChange={(event) => { const value = event.target.value; setWorkspace((current) => ({ ...current, elements: current.elements.map((element) => element.id === selected.id ? { ...element, title: value } : element), canvases: current.canvases.map((canvas) => canvas.id === selected.childCanvasId ? { ...canvas, title: value } : canvas) })) }} /> : <div className="swatches">{palette.map((color) => <button key={color} style={{ backgroundColor: color }} onClick={() => changeElements((all) => all.map((element) => element.id === selected.id ? { ...element, color } : element))} />)}</div>}</div>}
    {dashboardOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setDashboardOpen(false) }}><section className="dashboard"><div className="dashboard-head"><div><div className="eyebrow">YOUR KNOWLEDGE SPACE</div><h1>Find your way back in.</h1></div><button className="icon-button" onClick={() => setDashboardOpen(false)}><X size={18} /></button></div><div className="dashboard-search"><Search size={17} /><input autoFocus placeholder="Search canvases and notes…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>↵</kbd></div>{searchQuery ? <div className="result-list">{searchResults.map((item) => <button className="result-row" key={item.id} onClick={() => { navigateToCanvas(item.canvasId); focusElement(item); setDashboardOpen(false) }}><span className="result-type">{item.type === 'canvas' ? 'CANVAS' : item.type.toUpperCase()}</span><span className="result-main"><strong>{item.title || item.text || 'Untitled'}</strong><small>{getCanvasPath(workspace.canvases, item.canvasId).map((canvas) => canvas.title).join(' / ')}</small></span><ArrowUpRight size={16} /></button>)}{!searchResults.length && <p className="empty-state">Nothing found yet. Try another word.</p>}</div> : <><div className="stats-row"><div><strong>{workspace.canvases.length}</strong><span>Canvases</span></div><div><strong>{workspace.elements.length}</strong><span>Elements</span></div><div><strong>{workspace.canvases.filter((canvas) => canvas.visits.some((time) => time > Date.now() - 7 * 86400000)).length}</strong><span>Visited this week</span></div></div><div className="dashboard-columns"><DashboardList title="Recently visited" items={sortedRecent} onOpen={enterCanvas} /><DashboardList title="Most visited" items={frequent} onOpen={enterCanvas} /><DashboardList title="A while ago" items={stale} onOpen={enterCanvas} /></div><div className="dashboard-foot"><span>Everything stays on this device.</span><button onClick={() => setDashboardOpen(false)}>Return to canvas <ArrowRight size={14} /></button></div></>}</section></div>}
    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={14} /></button></div>}
  </main>
}

function pointInside(point: Point, item: CanvasElement) { return point.x >= item.x && point.x <= item.x + item.width && point.y >= item.y && point.y <= item.y + item.height }
function strokePath(points: Point[]) { if (!points.length) return ''; return `M ${points.map((point) => `${point.x} ${point.y}`).join(' L ')}` }
function outlinePath(points: Point[]) {
  const outline = getStroke(points, { size: 3, thinning: 0.45, smoothing: 0.6, streamline: 0.45 })
  return outline.length ? `M ${outline.map((point) => `${point[0]} ${point[1]}`).join(' L ')} Z` : ''
}

function CanvasItem({ element, child, selected, onSelect, onTextChange, onEnter }: { element: CanvasElement; child?: CanvasRecord; selected: boolean; onSelect: () => void; onTextChange: (text: string) => void; onEnter: () => void }) {
  const style = { left: element.x, top: element.y, width: element.width, height: element.height, zIndex: element.zIndex, color: element.color } as const
  if (element.type === 'text') return <div data-element-id={element.id} className={`canvas-item text-card ${selected ? 'selected' : ''}`} style={style} onClick={(event) => { if ((event.target as HTMLElement).tagName !== 'TEXTAREA') onSelect() }}><textarea value={element.text ?? ''} placeholder="A thought, a question, a beginning…" onChange={(event) => onTextChange(event.target.value)} onPointerDown={(event) => event.stopPropagation()} /></div>
  if (element.type === 'image') return <div data-element-id={element.id} className={`canvas-item image-card ${selected ? 'selected' : ''}`} style={style} onClick={onSelect}><img src={element.imageUrl} alt={element.title ?? ''} draggable="false" /><span>{element.title}</span></div>
  if (element.type === 'canvas') return <div data-element-id={element.id} className={`canvas-item child-card ${selected ? 'selected' : ''}`} style={style} onClick={onSelect} onDoubleClick={onEnter}><div className="child-preview" style={{ backgroundColor: child?.background ?? '#f4f3ef' }}><div className="preview-dots" />{child && <span className="preview-name">{child.title}</span>}<span className="preview-enter"><ArrowUpRight size={15} /></span></div><div className="child-caption"><span>{element.title || child?.title || 'Untitled canvas'}</span><ChevronRight size={14} /></div></div>
  if (element.type === 'stroke') return <svg data-element-id={element.id} className={`canvas-item vector-item ${selected ? 'selected' : ''}`} style={style} viewBox={`0 0 ${Math.max(1, element.width)} ${Math.max(1, element.height)}`} onClick={onSelect}><path d={outlinePath(element.points ?? [])} fill={element.color ?? '#547768'} /></svg>
  return <svg data-element-id={element.id} className={`canvas-item vector-item ${selected ? 'selected' : ''}`} style={style} viewBox={`0 0 ${element.width} ${element.height}`} onClick={onSelect}><line x1="0" y1="0" x2={element.width} y2={element.height} stroke={element.color ?? '#a35e45'} strokeWidth="2" markerEnd={element.type === 'arrow' ? 'url(#arrowhead)' : undefined} /><defs><marker id="arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="#a35e45" strokeWidth="1.5" /></marker></defs></svg>
}

function IndexGroup({ title, items, onPick }: { title: string; items: CanvasElement[]; onPick: (item: CanvasElement) => void }) {
  return <details className="index-group" open><summary>{title}<span>{items.length}</span><ChevronDown size={13} /></summary>{items.map((item) => <button key={item.id} onClick={() => onPick(item)}><span className="index-bullet" />{item.title || item.text || 'Untitled'}</button>)}</details>
}

function DashboardList({ title, items, onOpen }: { title: string; items: CanvasRecord[]; onOpen: (id: string) => void }) {
  return <section className="dashboard-list"><h2>{title}</h2>{items.map((canvas) => <button key={canvas.id} onClick={() => onOpen(canvas.id)}><span className="list-dot" /><span>{canvas.title}</span><small>{canvas.visitCount} visits</small><ChevronRight size={14} /></button>)}</section>
}

function Minimap({ elements, camera, onNavigate }: { elements: CanvasElement[]; camera: Camera; onNavigate: (camera: Camera) => void }) {
  const bounds = elements.length ? { x: Math.min(...elements.map((element) => element.x)), y: Math.min(...elements.map((element) => element.y)), right: Math.max(...elements.map((element) => element.x + element.width)), bottom: Math.max(...elements.map((element) => element.y + element.height)) } : { x: -500, y: -350, right: 500, bottom: 350 }
  const width = Math.max(900, bounds.right - bounds.x + 360), height = Math.max(600, bounds.bottom - bounds.y + 280)
  const scale = Math.min(150 / width, 102 / height)
  return <div className="minimap"><div className="minimap-label">MAP</div><svg viewBox={`0 0 160 112`} onPointerDown={(event) => { const rect = event.currentTarget.getBoundingClientRect(); const px = (event.clientX - rect.left) * 160 / rect.width; const py = (event.clientY - rect.top) * 112 / rect.height; onNavigate({ ...camera, x: 80 - (bounds.x + px / scale) * camera.zoom, y: 56 - (bounds.y + py / scale) * camera.zoom }) }}><g transform={`translate(${(160 - width * scale) / 2 - bounds.x * scale} ${(112 - height * scale) / 2 - bounds.y * scale}) scale(${scale})`}>{elements.map((element) => <rect key={element.id} x={element.x} y={element.y} width={Math.max(element.width, 16)} height={Math.max(element.height, 12)} rx="4" fill={element.type === 'canvas' ? '#d9e2d5' : '#d9b09c'} opacity=".85" />)}<rect className="map-viewport" x={-camera.x / camera.zoom} y={-camera.y / camera.zoom} width={160 / scale / camera.zoom} height={112 / scale / camera.zoom} /></g></svg></div>
}
