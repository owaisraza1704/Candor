import { useLayoutEffect, useMemo, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { Map } from 'lucide-react'
import CanvasDrawer from './CanvasDrawer'
import { getMinimapLayout, type Camera, type CanvasElement, type Point } from './model'
import './minimap.css'

type MinimapProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  elements: CanvasElement[]
  camera: Camera
  onNavigate: (camera: Camera) => void
}

type MapBounds = ReturnType<typeof getMinimapLayout>['bounds']

export default function Minimap({ viewportRef, elements, camera, onNavigate }: MinimapProps) {
  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [dragBounds, setDragBounds] = useState<MapBounds | null>(null)

  useLayoutEffect(() => {
    const element = viewportRef.current
    if (!element) return

    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      setViewport((current) => current.width === width && current.height === height ? current : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [viewportRef])

  const layout = useMemo(() => getMinimapLayout(elements, camera, viewport), [elements, camera, viewport])
  const bounds = dragBounds ?? layout.bounds
  const view = layout.view

  function centerOn(point: Point) {
    onNavigate({
      x: viewport.width / 2 - point.x * camera.zoom,
      y: viewport.height / 2 - point.y * camera.zoom,
      zoom: camera.zoom,
    })
  }

  function navigateFromPointer(event: PointerEvent<SVGSVGElement>) {
    const transform = event.currentTarget.getScreenCTM()
    if (!transform) return
    centerOn(new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse()))
  }

  function navigateFromKey(event: KeyboardEvent<SVGSVGElement>) {
    const center = { x: view.x + view.width / 2, y: view.y + view.height / 2 }
    switch (event.key) {
      case 'ArrowLeft': center.x -= view.width / 4; break
      case 'ArrowRight': center.x += view.width / 4; break
      case 'ArrowUp': center.y -= view.height / 4; break
      case 'ArrowDown': center.y += view.height / 4; break
      default: return
    }
    event.preventDefault()
    centerOn(center)
  }

  return (
    <CanvasDrawer id="canvas-minimap" title="Minimap" tabLabel="Map" icon={<Map size={18} aria-hidden="true" />}>
      {viewport.width > 0 && viewport.height > 0 && (
        <svg
          className="minimap-surface"
          viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
          tabIndex={0}
          role="group"
          aria-label="Canvas overview. Use the arrow keys to move the view."
          onKeyDown={navigateFromKey}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return
            event.currentTarget.setPointerCapture(event.pointerId)
            // Keep map coordinates steady while the pointer moves the viewport.
            setDragBounds(bounds)
            navigateFromPointer(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) navigateFromPointer(event)
          }}
          onLostPointerCapture={() => setDragBounds(null)}
        >
          {elements.map((element) => (
            <rect
              key={element.id}
              className={element.type === 'canvas' ? 'minimap-element minimap-canvas' : 'minimap-element'}
              x={element.x}
              y={element.y}
              width={Math.max(element.width, 1)}
              height={Math.max(element.height, 1)}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <rect className="map-viewport" {...view} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <span className="minimap-legend">Current view</span>
    </CanvasDrawer>
  )
}
