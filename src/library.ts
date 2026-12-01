import { workspaceUrl, type CanvasElement, type CanvasRecord, type Workspace } from './model'

type IndexEntry = {
  id: string
  title: string
  path: string
  kind: string
  href: string
}

export type CanvasIndexEntry = IndexEntry & { visits: number }

const itemLabels = { text: 'Note', image: 'Image', stroke: 'Drawing', line: 'Line', arrow: 'Arrow' }

export function buildLibraryIndex(library: Workspace) {
  const childrenByParent = new Map<string, CanvasRecord[]>()
  const itemsByCanvas = new Map<string, CanvasElement[]>()
  const roots: CanvasRecord[] = []
  for (const canvas of library.canvases) {
    if (!canvas.parentId) roots.push(canvas)
    else {
      const children = childrenByParent.get(canvas.parentId) ?? []
      children.push(canvas)
      childrenByParent.set(canvas.parentId, children)
    }
  }
  for (const item of library.elements) {
    const items = itemsByCanvas.get(item.canvasId) ?? []
    items.push(item)
    itemsByCanvas.set(item.canvasId, items)
  }

  const workspaceEntries: CanvasIndexEntry[] = []
  const canvasEntries: CanvasIndexEntry[] = []
  const elementEntries: IndexEntry[] = []
  let totalCanvases = 0
  let totalItems = 0
  const workspaces = roots.map((root) => {
    let canvasCount = 0
    let itemCount = 0
    let modifiedAt = root.modifiedAt
    const pending = [{ canvas: root, path: '' }]
    while (pending.length) {
      const { canvas, path } = pending.pop()!
      const title = canvas.title.trim() || 'Untitled canvas'
      const canvasPath = path ? `${path} / ${title}` : title
      const isRoot = canvas.id === root.id
      const entries = isRoot ? workspaceEntries : canvasEntries
      entries.push({ id: canvas.id, title, path, kind: isRoot ? 'Workspace' : 'Canvas', href: workspaceUrl(root.id, canvas.id), visits: canvas.visitCount })
      canvasCount += 1
      modifiedAt = Math.max(modifiedAt, canvas.modifiedAt)

      for (const item of itemsByCanvas.get(canvas.id) ?? []) {
        if (item.type === 'canvas') continue
        const kind = itemLabels[item.type]
        elementEntries.push({ id: item.id, title: item.text?.trim() || item.title?.trim() || kind, path: canvasPath, kind, href: workspaceUrl(root.id, canvas.id, item.id) })
        itemCount += 1
      }
      for (const child of childrenByParent.get(canvas.id) ?? []) pending.push({ canvas: child, path: canvasPath })
    }
    totalCanvases += canvasCount
    totalItems += itemCount
    return { root, canvasCount, itemCount, modifiedAt }
  }).sort((a, b) => b.modifiedAt - a.modifiedAt)

  return { workspaces, workspaceEntries, canvasEntries, elementEntries, totalCanvases, totalItems }
}
