import Dexie, { type Table } from 'dexie'
import { createId, defaultCanvas, type CanvasElement, type CanvasRecord, type Workspace } from './model'

class CandorDatabase extends Dexie {
  canvases!: Table<CanvasRecord, string>
  elements!: Table<CanvasElement, string>
  constructor() {
    super('candor-workspace')
    this.version(1).stores({ canvases: 'id,parentId,title,modifiedAt,lastVisitedAt', elements: 'id,canvasId,type,childCanvasId' })
  }
}

export const database = new CandorDatabase()
export function loadLibrary() {
  return database.transaction('r', database.canvases, database.elements, async () => {
    const [canvases, elements] = await Promise.all([database.canvases.toArray(), database.elements.toArray()])
    return { canvases, elements }
  })
}

export function loadWorkspace(rootId: string) {
  return database.transaction('r', database.canvases, database.elements, async () => {
    const root = await database.canvases.get(rootId)
    if (!root || root.parentId) return null

    const canvases = [root]
    let level = [root]
    while (level.length) {
      level = await database.canvases.where('parentId').anyOf(level.map((canvas) => canvas.id)).toArray()
      canvases.push(...level)
    }
    const elements = await database.elements.where('canvasId').anyOf(canvases.map((canvas) => canvas.id)).toArray()
    return { canvases, elements }
  })
}

export async function createWorkspace(title: string) {
  const root = { ...defaultCanvas(), title }
  await database.canvases.add(root)
}

export async function renameWorkspace(id: string, title: string) {
  const updated = await database.canvases.where('id').equals(id)
    .and((canvas) => canvas.parentId === null)
    .modify({ title, modifiedAt: Date.now() })
  if (!updated) throw new Error('Workspace not found')
}

export async function importWorkspaceCopy(workspace: Workspace) {
  const roots = workspace.canvases.filter((canvas) => canvas.parentId === null)
  const [root] = roots
  const canvasIds = new Map(workspace.canvases.map((canvas) => [canvas.id, createId()]))
  const attached = new Set<string>()
  const children = new Map<string, string[]>()
  for (const canvas of workspace.canvases) {
    if (canvas.parentId === null) continue
    const siblings = children.get(canvas.parentId) ?? []
    siblings.push(canvas.id)
    children.set(canvas.parentId, siblings)
  }
  const pending = roots.map((canvas) => canvas.id)
  while (pending.length) {
    const id = pending.pop()!
    if (attached.has(id)) throw new Error('Invalid canvas tree')
    attached.add(id)
    for (const child of children.get(id) ?? []) pending.push(child)
  }
  if (!root || attached.size !== workspace.canvases.length || workspace.elements.some((item) => !canvasIds.has(item.canvasId) || (item.childCanvasId && !canvasIds.has(item.childCanvasId)))) {
    throw new Error('Invalid canvas tree')
  }

  await saveWorkspace({
    canvases: workspace.canvases.map((canvas) => ({
      ...canvas,
      id: canvasIds.get(canvas.id)!,
      parentId: canvas.parentId === null ? null : canvasIds.get(canvas.parentId)!,
      title: canvas.parentId === null ? `${canvas.title} (imported)` : canvas.title,
    })),
    elements: workspace.elements.map((item) => ({
      ...item,
      id: createId(),
      canvasId: canvasIds.get(item.canvasId)!,
      childCanvasId: item.childCanvasId ? canvasIds.get(item.childCanvasId) : undefined,
    })),
  })
  return canvasIds.get(root.id)!
}

export async function saveWorkspace(workspace: Workspace, previous?: Workspace) {
  const oldCanvases = new Map(previous?.canvases.map((canvas) => [canvas.id, canvas]))
  const oldElements = new Map(previous?.elements.map((element) => [element.id, element]))
  const changedCanvases = workspace.canvases.filter((canvas) => canvas !== oldCanvases.get(canvas.id))
  const changedElements = workspace.elements.filter((element) => element !== oldElements.get(element.id))
  const nextCanvasIds = new Set(workspace.canvases.map((canvas) => canvas.id))
  const removedCanvasIds = [...oldCanvases.keys()].filter((id) => !nextCanvasIds.has(id))
  for (const element of workspace.elements) oldElements.delete(element.id)

  await database.transaction('rw', database.canvases, database.elements, async () => {
    if (changedCanvases.length) {
      const storedCanvases = previous ? await database.canvases.bulkGet(changedCanvases.map((canvas) => canvas.id)) : []
      await database.canvases.bulkPut(changedCanvases.map((canvas, index) => {
        const before = oldCanvases.get(canvas.id)
        const stored = storedCanvases[index]
        if (!before || !stored) return canvas

        // Camera and visit updates must preserve settings saved by another tab.
        return {
          ...canvas,
          title: canvas.parentId === null ? stored.title : canvas.title,
          background: canvas.background === before.background ? stored.background : canvas.background,
          pattern: canvas.pattern === before.pattern ? stored.pattern : canvas.pattern,
          modifiedAt: Math.max(canvas.modifiedAt, stored.modifiedAt),
        }
      }))
    }
    if (changedElements.length) await database.elements.bulkPut(changedElements)
    if (removedCanvasIds.length) await database.canvases.bulkDelete(removedCanvasIds)
    if (oldElements.size) await database.elements.bulkDelete([...oldElements.keys()])
  })
}
