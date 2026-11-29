import Dexie, { type Table } from 'dexie'
import type { CanvasElement, CanvasRecord } from './model'

class CandorDatabase extends Dexie {
  canvases!: Table<CanvasRecord, string>
  elements!: Table<CanvasElement, string>
  constructor() {
    super('candor-workspace')
    this.version(1).stores({ canvases: 'id,parentId,title,modifiedAt,lastVisitedAt', elements: 'id,canvasId,type,childCanvasId' })
  }
}

export const database = new CandorDatabase()
export async function loadWorkspace() {
  const [canvases, elements] = await Promise.all([database.canvases.toArray(), database.elements.toArray()])
  return { canvases, elements }
}
export async function saveWorkspace(canvases: CanvasRecord[], elements: CanvasElement[]) {
  await database.transaction('rw', database.canvases, database.elements, async () => {
    await database.canvases.bulkPut(canvases)
    await database.elements.bulkPut(elements)
  })
}
