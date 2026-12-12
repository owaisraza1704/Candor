import { useRef, useState } from 'react'
import { workspaceUrl, type CanvasRecord, type Workspace } from './model'
import { importWorkspaceCopy, loadWorkspace } from './storage'

export default function WorkspaceFiles({ workspaces }: { workspaces: CanvasRecord[] }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [workspaceId, setWorkspaceId] = useState('')
  const [working, setWorking] = useState<'import' | 'export' | null>(null)
  const [error, setError] = useState('')
  const canExport = workspaces.some((workspace) => workspace.id === workspaceId)

  async function exportWorkspace() {
    if (working || !canExport) return
    setWorking('export')
    setError('')
    try {
      const workspace = await loadWorkspace(workspaceId)
      if (!workspace) throw new Error('Workspace unavailable')
      const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...workspace })
      const link = document.createElement('a')
      const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }))
      link.href = url
      link.download = 'candor-workspace.json'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch {
      setError('Candor could not export this workspace.')
    } finally {
      setWorking(null)
    }
  }

  async function importWorkspace(file: File) {
    if (working) return
    setWorking('import')
    setError('')
    try {
      const parsed = JSON.parse(await file.text()) as Workspace & { version?: number }
      if (parsed.version !== 1 || !Array.isArray(parsed.canvases) || !Array.isArray(parsed.elements)) {
        throw new Error('Invalid workspace')
      }
      const importedId = await importWorkspaceCopy(parsed)
      window.location.assign(workspaceUrl(importedId))
    } catch {
      setError('Candor could not import this workspace file.')
      setWorking(null)
    }
  }

  return (
    <details className="library-files" id="workspace-files">
      <summary>Workspace files</summary>
      <div className="library-files-actions">
        <button type="button" disabled={working !== null} onClick={() => fileInput.current?.click()}>
          {working === 'import' ? 'Importing…' : 'Import workspace'}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void importWorkspace(file)
            event.target.value = ''
          }}
        />
        <label>
          <span className="library-sr-only">Workspace to export</span>
          <select value={workspaceId} onChange={(event) => setWorkspaceId(event.target.value)} disabled={working !== null}>
            <option value="">Choose a workspace</option>
            {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.title}</option>)}
          </select>
        </label>
        <button type="button" disabled={!canExport || working !== null} onClick={() => void exportWorkspace()}>
          {working === 'export' ? 'Exporting…' : 'Export workspace'}
        </button>
      </div>
      {error && <p className="library-files-error" role="alert">{error}</p>}
    </details>
  )
}
