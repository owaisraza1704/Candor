export type Point = { x: number; y: number }
export type Camera = { x: number; y: number; zoom: number }
export type ElementKind = 'text' | 'plain-text' | 'image' | 'canvas' | 'stroke' | 'line' | 'arrow'
export type Brush = 'fine' | 'pen' | 'marker'
export type TextFont = 'sans' | 'serif' | 'mono'
export type TextStyle = { color: string; fontSize: number; fontFamily: TextFont }
export type CanvasElement = {
  id: string; canvasId: string; type: ElementKind; x: number; y: number; width: number; height: number
  text?: string; title?: string; childCanvasId?: string; imageUrl?: string; points?: Point[]
  color?: string; background?: string; brush?: Brush; fontSize?: number; fontFamily?: TextFont; zIndex: number
}
export type CanvasRecord = {
  id: string; parentId: string | null; title: string; background: string; pattern: string
  camera: Camera; createdAt: number; modifiedAt: number; lastVisitedAt: number | null
  visitCount: number; visits: number[]
}
export type Workspace = { canvases: CanvasRecord[]; elements: CanvasElement[] }

export function getTextBoxTitle(element: CanvasElement): string {
  return element.title?.trim() || 'Untitled text box'
}

export function getConnectorPoints(element: CanvasElement): [Point, Point] {
  return [element.points?.[0] ?? { x: 0, y: 0 }, element.points?.[1] ?? { x: element.width, y: element.height }]
}

export const createId = () => crypto.randomUUID()
export const defaultCanvas = (): CanvasRecord => ({
  id: createId(), parentId: null, title: 'My Workspace', background: '#f4f3ef', pattern: 'dots',
  camera: { x: 0, y: 0, zoom: 1 }, createdAt: Date.now(), modifiedAt: Date.now(), lastVisitedAt: null, visitCount: 0, visits: [],
})

export function recordCanvasVisit(canvas: CanvasRecord, now: number): CanvasRecord {
  return { ...canvas, lastVisitedAt: now, visitCount: canvas.visitCount + 1, visits: [...canvas.visits, now] }
}

export function workspaceUrl(rootId: string, canvasId = rootId, itemId?: string) {
  const query = new URLSearchParams()
  if (canvasId !== rootId) query.set('canvas', canvasId)
  if (itemId) query.set('item', itemId)
  return `/app/workspace/${encodeURIComponent(rootId)}${query.size ? `?${query}` : ''}`
}

export function worldToScreen(point: Point, camera: Camera): Point {
  return { x: point.x * camera.zoom + camera.x, y: point.y * camera.zoom + camera.y }
}

export function screenToWorld(point: Point, camera: Camera): Point {
  return { x: (point.x - camera.x) / camera.zoom, y: (point.y - camera.y) / camera.zoom }
}

export function getMinimapLayout(elements: CanvasElement[], camera: Camera, viewport: { width: number; height: number }) {
  const origin = screenToWorld({ x: 0, y: 0 }, camera)
  const end = screenToWorld({ x: viewport.width, y: viewport.height }, camera)
  const view = { ...origin, width: end.x - origin.x, height: end.y - origin.y }
  let left = origin.x
  let top = origin.y
  let right = end.x
  let bottom = end.y

  for (const element of elements) {
    left = Math.min(left, element.x)
    top = Math.min(top, element.y)
    right = Math.max(right, element.x + element.width)
    bottom = Math.max(bottom, element.y + element.height)
  }

  const padding = Math.max(right - left, bottom - top) * 0.06
  return {
    view,
    bounds: { x: left - padding, y: top - padding, width: right - left + 2 * padding, height: bottom - top + 2 * padding },
  }
}

export function getCanvasPath(canvases: CanvasRecord[], canvasId: string): CanvasRecord[] {
  const path: CanvasRecord[] = []
  let canvas = canvases.find((entry) => entry.id === canvasId)
  while (canvas) {
    path.unshift(canvas)
    canvas = canvas.parentId ? canvases.find((entry) => entry.id === canvas!.parentId) : undefined
  }
  return path
}

export function isAncestor(canvases: CanvasRecord[], ancestorId: string, canvasId: string): boolean {
  let canvas = canvases.find((entry) => entry.id === canvasId)
  while (canvas?.parentId) {
    if (canvas.parentId === ancestorId) return true
    canvas = canvases.find((entry) => entry.id === canvas!.parentId)
  }
  return false
}
