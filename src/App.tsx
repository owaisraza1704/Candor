import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronRight, Eraser, Hand, Image as ImageIcon, Layers2, List, Minus, MousePointer2, PanelsTopLeft, Pencil, Plus, Redo2, SquarePen, Trash2, Type, Undo2, X } from 'lucide-react'
import { getStroke } from 'perfect-freehand'
import CanvasDrawer from './CanvasDrawer'
import { BackgroundControls, brushes, ColorChoices, DrawControls, fontFamilies, TextControls } from './CanvasStyleControls'
import Minimap from './Minimap'
import ProductHeader from './ProductHeader'
import { createId, defaultCanvas, getCanvasPath, getConnectorPoints, getTextBoxTitle, recordCanvasVisit, screenToWorld, type Brush, type Camera, type CanvasElement, type CanvasRecord, type Point, type TextStyle, type Workspace } from './model'
import { loadWorkspace, saveWorkspace } from './storage'

const creationTools = [
  ['draw', Pencil, 'Draw'], ['text', Type, 'Text'], ['text-box', SquarePen, 'Text Box'],
  ['line', Minus, 'Line'], ['arrow', ArrowUpRight, 'Arrow'], ['canvas', Layers2, 'Canvas'],
  ['background', PanelsTopLeft, 'Background'],
] as const
const utilityTools = [['select', MousePointer2, 'Select'], ['pan', Hand, 'Pan'], ['image', ImageIcon, 'Image'], ['eraser', Eraser, 'Erase']] as const
type Tool = (typeof creationTools | typeof utilityTools)[number][0]
type Edit = { canvases: CanvasRecord[]; elements: CanvasElement[] }
type TextBoxField = 'title' | 'text'
type DrawingTool = 'draw' | 'line' | 'arrow'
const defaultTextStyle: TextStyle = { color: '#34372e', fontSize: 18, fontFamily: 'sans' }
const defaultDrawColor = '#547768'
const connectorColor = '#a35e45'

function hasToolOptions(tool: Tool) {
  return tool === 'draw' || tool === 'text' || tool === 'text-box' || tool === 'background'
}

export default function App({ rootId }: { rootId: string }) {
  const [workspace, setWorkspace] = useState<Workspace>({ canvases: [], elements: [] })
  const [activeId, setActiveId] = useState('')
  const [tool, setTool] = useState<Tool>('select')
  const [toolOptionsOpen, setToolOptionsOpen] = useState(true)
  const [drawStyle, setDrawStyle] = useState<{ brush: Brush; color: string }>({ brush: 'pen', color: defaultDrawColor })
  const [textStyle, setTextStyle] = useState({ ...defaultTextStyle, fontSize: 24 })
  const [boxStyle, setBoxStyle] = useState({ ...defaultTextStyle, background: '#ffffff' })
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
  const drawing = useRef<{ tool: DrawingTool; points: Point[] } | null>(null)
  const [liveDrawing, setLiveDrawing] = useState<typeof drawing.current>(null)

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

  const deleteElement = (id: string) => {
    changeElements((all) => all.filter((element) => element.id !== id))
    setSelectedId(null)
  }

  const styleElement = (id: string, style: Partial<CanvasElement>) => {
    changeElements((all) => all.map((element) => element.id === id ? { ...element, ...style } : element))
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

  const addText = (point: Point, isBox: boolean) => {
    const element: CanvasElement = {
      id: createId(), canvasId: activeId, type: isBox ? 'text' : 'plain-text', x: point.x, y: point.y,
      width: isBox ? 260 : 320, height: isBox ? 120 : 58, text: '', zIndex: Date.now(),
      ...(isBox ? { title: '', ...boxStyle } : textStyle),
    }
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
    if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest('button')) return
    const point = worldAt(event)
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-element-id]')
    const id = target?.dataset.elementId
    if (tool === 'text' || tool === 'text-box') {
      if (!id) {
        event.preventDefault()
        addText(point, tool === 'text-box')
      }
      return
    }
    if (tool === 'canvas') { if (!id) addChild(point); return }
    if (tool === 'draw' || tool === 'line' || tool === 'arrow') {
      drawing.current = { tool, points: [point] }
      setLiveDrawing(drawing.current)
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    if (tool === 'background') {
      panRef.current = { start: { x: event.clientX, y: event.clientY }, camera }
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    if (tool === 'eraser' && id) { deleteElement(id); return }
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
    } else if (drawing.current) {
      const { tool, points } = drawing.current
      const point = worldAt(event)
      drawing.current = { tool, points: tool === 'draw' ? [...points, point] : [points[0], point] }
      setLiveDrawing(drawing.current)
    }
  }

  const finishPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return
    if (dragRef.current) {
      setWorkspace((current) => ({ ...current, canvases: current.canvases.map((canvas) => canvas.id === activeId ? { ...canvas, modifiedAt: Date.now() } : canvas) }))
    }
    if (drawing.current && event.type !== 'pointercancel') {
      const { tool, points } = drawing.current
      const isStroke = tool === 'draw'
      const end = worldAt(event)
      const finalPoints = isStroke ? points : [points[0], end]
      if (isStroke || Math.hypot(end.x - points[0].x, end.y - points[0].y) * camera.zoom >= 2) {
        const xs = finalPoints.map((point) => point.x), ys = finalPoints.map((point) => point.y)
        const minX = Math.min(...xs), minY = Math.min(...ys)
        changeElements((all) => [...all, {
          id: createId(), canvasId: activeId, type: isStroke ? 'stroke' : tool, x: minX, y: minY,
          width: Math.max(...xs) - minX || 1, height: Math.max(...ys) - minY || 1,
          points: finalPoints.map((point) => ({ x: point.x - minX, y: point.y - minY })), zIndex: Date.now(),
          ...(isStroke ? drawStyle : { color: connectorColor }),
        }])
      }
    }
    dragRef.current = null
    panRef.current = null
    drawing.current = null
    setLiveDrawing(null)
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

  let controls
  if (tool === 'background') {
    controls = <BackgroundControls background={activeCanvas.background} pattern={activeCanvas.pattern} onChange={(change) => {
      remember()
      updateCanvas(activeId, (canvas) => ({ ...canvas, ...change, modifiedAt: Date.now() }))
    }} />
  } else if (tool === 'draw') {
    controls = <DrawControls {...drawStyle} onChange={(change) => setDrawStyle((style) => ({ ...style, ...change }))} />
  } else if (tool === 'text' || tool === 'text-box') {
    controls = tool === 'text-box'
      ? <TextControls style={boxStyle} background={boxStyle.background} onChange={(change) => setBoxStyle((style) => ({ ...style, ...change }))} />
      : <TextControls style={textStyle} onChange={(change) => setTextStyle((style) => ({ ...style, ...change }))} />
  } else if (selected?.type === 'text' || selected?.type === 'plain-text') {
    controls = <TextControls style={{
      color: selected.color ?? defaultTextStyle.color,
      fontSize: selected.fontSize ?? defaultTextStyle.fontSize,
      fontFamily: selected.fontFamily ?? defaultTextStyle.fontFamily,
    }} background={selected.type === 'text' ? selected.background ?? 'transparent' : undefined} onChange={(change) => styleElement(selected.id, change)} />
  } else if (selected?.type === 'stroke') {
    controls = <DrawControls brush={selected.brush ?? 'pen'} color={selected.color ?? defaultDrawColor} onChange={(change) => styleElement(selected.id, change)} />
  } else if (selected?.type === 'line' || selected?.type === 'arrow') {
    controls = <ColorChoices label="Line color" value={selected.color ?? connectorColor} onChange={(color) => styleElement(selected.id, { color })} />
  } else if (selected?.type === 'canvas') {
    controls = <input className="canvas-name-input" aria-label="Sub-canvas name" value={selected.title ?? ''} onChange={(event) => {
      const title = event.target.value
      setWorkspace((current) => ({
        ...current,
        elements: current.elements.map((element) => element.id === selected.id ? { ...element, title } : element),
        canvases: current.canvases.map((canvas) => canvas.id === selected.childCanvasId ? { ...canvas, title, modifiedAt: Date.now() } : canvas),
      }))
    }} />
  }

  const showStyleBar = (controls || selected) && (!hasToolOptions(tool) || toolOptionsOpen)
  const renderTools = (tools: readonly (typeof utilityTools[number] | typeof creationTools[number])[], showLabels: boolean) => tools.map(([key, Icon, label]) => {
    const active = tool === key
    const expanded = hasToolOptions(key) ? active && toolOptionsOpen : undefined
    return <button type="button" className={`tool-button${showLabels ? ' tool-labeled' : ''}${active ? ' active' : ''}`} key={key}
      title={label} aria-label={label} aria-pressed={active} aria-expanded={expanded} aria-controls={expanded ? 'canvas-tool-options' : undefined}
      onClick={() => {
        setSelectedId(null)
        setToolOptionsOpen(!active || !toolOptionsOpen)
        setTool(key)
        if (key === 'image') document.getElementById('image-picker')?.click()
      }}>
      <Icon size={17} aria-hidden="true" />{showLabels && <span>{label}</span>}
    </button>
  })

  return <main className="app-shell">
    <ProductHeader editor={{
      path,
      onSelectCanvas: enterCanvas,
      onNavigate: followLink,
      saveState: saveFailed ? 'failed' : saving ? 'saving' : 'saved',
    }} />
    <section className="workspace">
      <div className={`canvas-area pattern-${activeCanvas.pattern}`} data-tool={tool} style={{ backgroundColor: activeCanvas.background }} ref={viewportRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={finishPointer} onPointerCancel={finishPointer}>
        <div className="world" style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})` }}>
          {elements.map((element) => (
            <CanvasItem
              key={element.id}
              element={element}
              child={workspace.canvases.find((canvas) => canvas.id === element.childCanvasId)}
              selected={selectedId === element.id}
              highlighted={highlightedId === element.id}
              editable={tool === 'select'}
              onSelect={() => setSelectedId(element.id)}
              onTextBoxChange={(field, value) => updateTextBox(element.id, field, value)}
              onEnter={() => element.childCanvasId && enterCanvas(element.childCanvasId)}
            />
          ))}
          {liveDrawing && <svg className="live-drawing" width="1" height="1" aria-hidden="true">
            {liveDrawing.tool === 'draw'
              ? <path d={outlinePath(liveDrawing.points, drawStyle.brush)} fill={drawStyle.color} />
              : <Connector start={liveDrawing.points[0]} end={liveDrawing.points[1] ?? liveDrawing.points[0]} color={connectorColor} markerId={liveDrawing.tool === 'arrow' ? 'arrowhead-preview' : undefined} />}
          </svg>}
        </div>
        <div className="bottom-left"><button className="back-pill" disabled={!activeCanvas.parentId} onClick={exitCanvas}><ArrowLeft size={15} /> Parent</button><span className="canvas-meta">{elements.length} {elements.length === 1 ? 'item' : 'items'}</span></div>
        <div className="zoom-controls" role="group" aria-label="Zoom"><button className="icon-button" aria-label="Zoom out" onClick={() => setCamera((value) => ({ ...value, zoom: Math.max(0.2, value.zoom / 1.15) }))}><Minus size={15} /></button><span>{Math.round(zoom * 100)}%</span><button className="icon-button" aria-label="Zoom in" onClick={() => setCamera((value) => ({ ...value, zoom: Math.min(4, value.zoom * 1.15) }))}><Plus size={15} /></button></div>
      </div>
      <aside className="canvas-edge-drawers" aria-label="Canvas side panels">
        <Minimap viewportRef={viewportRef} elements={elements} camera={camera} onNavigate={setCamera} />
        <ElementIndex elements={elements} workspaceElements={workspace.elements} onPick={revealElement} />
      </aside>
    </section>
    <div className="toolbar-wrap">
      {showStyleBar && <div id="canvas-tool-options" className="canvas-style-bar" role="group" aria-label="Canvas tool options">
        {controls}
        {selected && <button type="button" className="delete-selection" onClick={() => deleteElement(selected.id)}>
          <Trash2 size={15} aria-hidden="true" />Delete
        </button>}
      </div>}
      <div className="toolbar" role="group" aria-label="Canvas tools">
        <div className="tool-cluster">{renderTools(utilityTools, false)}</div>
        <span className="tool-divider" aria-hidden="true" />
        <div className="tool-cluster tool-creation">{renderTools(creationTools, true)}</div>
        <span className="tool-divider" aria-hidden="true" />
        <div className="tool-cluster">
          <button className="tool-button" title="Undo" aria-label="Undo" onClick={undo} disabled={!history.length}><Undo2 size={17} /></button>
          <button className="tool-button" title="Redo" aria-label="Redo" onClick={redo} disabled={!future.length}><Redo2 size={17} /></button>
        </div>
        <input id="image-picker" type="file" accept="image/*" hidden onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void addImage(file, screenToWorld({ x: 180, y: 150 }, camera))
          event.currentTarget.value = ''
        }} />
      </div>
    </div>
    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={14} /></button></div>}
  </main>
}

function pointInside(point: Point, item: CanvasElement) { return point.x >= item.x && point.x <= item.x + item.width && point.y >= item.y && point.y <= item.y + item.height }
function outlinePath(points: Point[], brush: Brush = 'pen') {
  const outline = getStroke(points, { size: (brushes[brush] ?? brushes.pen).size, thinning: 0.45, smoothing: 0.6, streamline: 0.45 })
  return outline.length ? `M ${outline.map((point) => `${point[0]} ${point[1]}`).join(' L ')} Z` : ''
}

function Connector({ start, end, color, markerId }: { start: Point; end: Point; color: string; markerId?: string }) {
  const coordinates = { x1: start.x, y1: start.y, x2: end.x, y2: end.y }
  return <>
    <line className="connector-hit-area" {...coordinates} stroke="transparent" strokeWidth="12" />
    <line {...coordinates} stroke={color} strokeWidth="2" markerEnd={markerId ? `url(#${markerId})` : undefined} />
    {markerId && <defs><marker id={markerId} markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M1 1 L9 5 L1 9" fill="none" stroke={color} strokeWidth="1.5" />
    </marker></defs>}
  </>
}

function CanvasItem({ element, child, selected, highlighted, editable, onSelect, onTextBoxChange, onEnter }: {
  element: CanvasElement
  child?: CanvasRecord
  selected: boolean
  highlighted: boolean
  editable: boolean
  onSelect: () => void
  onTextBoxChange: (field: TextBoxField, value: string) => void
  onEnter: () => void
}) {
  const style = { left: element.x, top: element.y, width: element.width, height: element.height, zIndex: element.zIndex, color: element.color } as const
  const selection = selected || highlighted ? 'selected' : ''
  const textAppearance = { ...style, fontSize: element.fontSize ?? defaultTextStyle.fontSize, fontFamily: fontFamilies[element.fontFamily ?? 'sans']?.css }
  const selectText = (event: React.PointerEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editable) return
    event.stopPropagation()
    onSelect()
  }
  if (element.type === 'plain-text') return (
    <div data-element-id={element.id} className={`canvas-item plain-text-card ${selection}`} style={textAppearance}>
      <input type="text" aria-label="Canvas text" value={element.text ?? ''} placeholder="Text" autoFocus={selected} readOnly={!editable}
        onChange={(event) => onTextBoxChange('text', event.target.value)} onPointerDown={selectText} />
    </div>
  )
  if (element.type === 'text') return (
    <div data-element-id={element.id} className={`canvas-item text-card ${selection}`} style={{ ...textAppearance, backgroundColor: element.background }} onClick={(event) => {
      if (event.target === event.currentTarget) onSelect()
    }}>
      <input
        type="text"
        aria-label="Text box title"
        placeholder="Title"
        value={element.title ?? ''}
        autoFocus={selected}
        readOnly={!editable}
        onChange={(event) => onTextBoxChange('title', event.target.value)}
        onPointerDown={selectText}
      />
      <textarea
        aria-label="Text box content"
        value={element.text ?? ''}
        placeholder="A thought, a question, a beginning…"
        readOnly={!editable}
        onChange={(event) => onTextBoxChange('text', event.target.value)}
        onPointerDown={selectText}
      />
    </div>
  )
  if (element.type === 'image') return <div data-element-id={element.id} className={`canvas-item image-card ${selection}`} style={style} onClick={onSelect}><img src={element.imageUrl} alt={element.title ?? ''} draggable="false" /><span>{element.title}</span></div>
  if (element.type === 'canvas') return <div data-element-id={element.id} className={`canvas-item child-card ${selection}`} style={style} onClick={onSelect} onDoubleClick={onEnter}><div className={`child-preview pattern-${child?.pattern ?? 'dots'}`} style={{ backgroundColor: child?.background ?? '#f4f3ef' }}>{child && <span className="preview-name">{child.title}</span>}<span className="preview-enter"><ArrowUpRight size={15} /></span></div><div className="child-caption"><span>{element.title || child?.title || 'Untitled canvas'}</span><ChevronRight size={14} /></div></div>
  const vectorClass = `canvas-item vector-item ${selection}`
  const viewBox = `0 0 ${Math.max(1, element.width)} ${Math.max(1, element.height)}`
  if (element.type === 'stroke') return <svg data-element-id={element.id} className={vectorClass} style={style} viewBox={viewBox} onClick={onSelect}><path className="brush-shape" d={outlinePath(element.points ?? [], element.brush)} fill={element.color ?? defaultDrawColor} /></svg>
  const [start, end] = getConnectorPoints(element)
  return <svg data-element-id={element.id} className={vectorClass} style={style} viewBox={viewBox} onClick={onSelect}>
    <Connector start={start} end={end} color={element.color ?? connectorColor} markerId={element.type === 'arrow' ? `arrowhead-${element.id}` : undefined} />
  </svg>
}

const indexGroups: { title: string; kinds: CanvasElement['type'][] }[] = [
  { title: 'Sub-canvases', kinds: ['canvas'] },
  { title: 'Text boxes', kinds: ['text'] },
  { title: 'Text', kinds: ['plain-text'] },
  { title: 'Images', kinds: ['image'] },
  { title: 'Drawings & lines', kinds: ['stroke', 'line', 'arrow'] },
]

const elementKindLabels = {
  canvas: 'Sub-canvas', text: 'Text box', 'plain-text': 'Text', image: 'Image', stroke: 'Drawing', line: 'Line', arrow: 'Arrow',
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
      fallback = { canvas: 'Untitled canvas', image: 'Untitled image', 'plain-text': 'Empty text' }[type]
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
    <CanvasDrawer id="canvas-element-index" title="Element index" tabLabel="Index" icon={<List size={18} aria-hidden="true" />}>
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
