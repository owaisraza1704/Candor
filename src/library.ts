import { getTextBoxTitle, workspaceUrl, type CanvasElement, type CanvasRecord, type Workspace } from './model'

type IndexEntry = {
  id: string
  title: string
  path: string
  kind: string
  href: string
  text?: string
}

export type CanvasIndexEntry = IndexEntry & { visits: number; children: CanvasIndexEntry[] }

const itemLabels = { text: 'Text box', 'plain-text': 'Text', image: 'Image', stroke: 'Drawing', line: 'Line', arrow: 'Arrow' }

function indexCanvas(canvas: CanvasRecord, rootId: string, path: string): CanvasIndexEntry {
  return {
    id: canvas.id,
    title: canvas.title.trim() || 'Untitled canvas',
    path,
    kind: canvas.id === rootId ? 'Workspace' : 'Canvas',
    href: workspaceUrl(rootId, canvas.id),
    visits: canvas.visitCount,
    children: [],
  }
}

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
    const tree = indexCanvas(root, root.id, '')
    const pending = [{ canvas: root, entry: tree }]
    while (pending.length) {
      const { canvas, entry } = pending.pop()!
      const canvasPath = entry.path ? `${entry.path} / ${entry.title}` : entry.title
      const entries = canvas.id === root.id ? workspaceEntries : canvasEntries
      entries.push(entry)
      canvasCount += 1
      modifiedAt = Math.max(modifiedAt, canvas.modifiedAt)

      for (const item of itemsByCanvas.get(canvas.id) ?? []) {
        if (item.type === 'canvas') continue
        const kind = itemLabels[item.type]
        elementEntries.push({
          id: item.id,
          title: item.type === 'text' ? getTextBoxTitle(item) : item.text?.trim() || item.title?.trim() || kind,
          text: item.type === 'text' ? item.text : undefined,
          path: canvasPath,
          kind,
          href: workspaceUrl(root.id, canvas.id, item.id),
        })
        itemCount += 1
      }
      for (const child of childrenByParent.get(canvas.id) ?? []) {
        const childEntry = indexCanvas(child, root.id, canvasPath)
        entry.children.push(childEntry)
        pending.push({ canvas: child, entry: childEntry })
      }
      entry.children.sort((a, b) => a.title.localeCompare(b.title))
    }
    totalCanvases += canvasCount
    totalItems += itemCount
    return { root, tree, canvasCount, itemCount, modifiedAt }
  }).sort((a, b) => b.modifiedAt - a.modifiedAt)

  return { workspaces, workspaceEntries, canvasEntries, elementEntries, totalCanvases, totalItems }
}
