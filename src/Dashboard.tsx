import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { liveQuery } from 'dexie'
import { Activity, Archive, ArrowRight, ArrowUpRight, Check, ChevronRight, FolderOpen, Layers2, LayoutDashboard, LockKeyhole, Pencil, Plus, Search, Square, StickyNote } from 'lucide-react'
import WorkspaceFiles from './WorkspaceFiles'
import { buildLibraryIndex, type CanvasIndexEntry } from './library'
import { workspaceUrl, type CanvasRecord, type Workspace } from './model'
import { createWorkspace, loadLibrary, renameWorkspace } from './storage'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const workspaceNameMaxLength = 80

export default function Dashboard() {
  const [library, setLibrary] = useState<Workspace | null>(null)
  const [indexFailed, setIndexFailed] = useState(false)
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editingWorkspace, setEditingWorkspace] = useState<CanvasRecord | null>(null)
  const [query, setQuery] = useState('')
  const [activity, setActivity] = useState<'workspaces' | 'canvases'>('workspaces')
  const workspaceNameInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const subscription = liveQuery(loadLibrary).subscribe({
      next: setLibrary,
      error: () => setIndexFailed(true),
    })
    return () => subscription.unsubscribe()
  }, [])

  const index = useMemo(() => library && buildLibraryIndex(library), [library])
  const metrics = [
    { label: 'Workspaces', value: index?.workspaces.length, icon: FolderOpen, tone: 'green' },
    { label: 'Canvases', value: index?.totalCanvases, icon: Layers2, tone: 'purple' },
    { label: 'Indexed elements', value: index?.totalItems, icon: StickyNote, tone: 'sand' },
  ]
  const search = query.trim().toLowerCase()
  const results = index && search ? [...index.workspaceEntries, ...index.canvasEntries, ...index.elementEntries]
    .filter((entry) => `${entry.title} ${entry.path} ${entry.kind} ${entry.text ?? ''}`.toLowerCase().includes(search)) : []
  const activityEntries = index ? (activity === 'workspaces' ? index.workspaceEntries : index.canvasEntries) : []
  const mostVisited = activityEntries.filter((entry) => entry.visits > 0).sort((a, b) => b.visits - a.visits || a.title.localeCompare(b.title)).slice(0, 4)
  const leastViewed = [...activityEntries].sort((a, b) => a.visits - b.visits || a.title.localeCompare(b.title)).slice(0, 4)

  async function addWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = name.trim()
    if (!title || creating) return

    setCreating(true)
    setCreateError('')
    try {
      await createWorkspace(title)
      setName('')
    } catch {
      setCreateError('Candor could not create this workspace. Try again.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="library-shell">
      <aside className="library-sidebar">
        <a className="site-brand" href="/" aria-label="Candor home"><span className="site-brand-mark" aria-hidden="true">c</span>Candor</a>
        <nav className="library-nav" aria-label="Dashboard navigation">
          <a href="/app" aria-current="page"><LayoutDashboard size={18} aria-hidden="true" />Overview</a>
          <a href="#global-index"><Search size={18} aria-hidden="true" />Global index</a>
          <a href="#activity"><Activity size={18} aria-hidden="true" />Activity</a>
          <a href="#workspace-files"><Archive size={18} aria-hidden="true" />Workspace files</a>
        </nav>
        <div className="library-device"><LockKeyhole size={16} aria-hidden="true" />Saved on this device</div>
      </aside>
      <main className="library-main">
        <section className="library-intro" aria-labelledby="library-title">
          <div>
            <h1 id="library-title">Your workspaces</h1>
            <p>Pick up where you left off or make room for a new idea.</p>
          </div>
          <form className="library-create" onSubmit={addWorkspace}>
            <label className="library-sr-only" htmlFor="workspace-name">Workspace name</label>
            <input id="workspace-name" ref={workspaceNameInput} value={name} onChange={(event) => setName(event.target.value)} placeholder="Workspace name" maxLength={workspaceNameMaxLength} required />
            <button type="submit" disabled={!index || !name.trim() || creating}><Plus size={16} />{creating ? 'Creating…' : 'Create workspace'}</button>
            {createError && <p role="alert">{createError}</p>}
          </form>
        </section>

        <dl className="library-metrics" aria-label="Workspace totals">
          {metrics.map(({ label, value, icon: Icon, tone }) => <div className="library-metric" key={label}>
            <span className={`library-metric-icon library-metric-${tone}`} aria-hidden="true"><Icon size={21} /></span>
            <div><dt>{label}</dt><dd>{value ?? '—'}</dd></div>
          </div>)}
        </dl>

        <div className="library-grid">
          <div className="library-workspace-stack">
            <section className="library-card library-workspaces" aria-labelledby="workspaces-title">
              <div className="library-card-heading"><h2 id="workspaces-title">Workspaces</h2></div>
              {index && !indexFailed && index.workspaces.length === 0 ? <div className="library-empty-workspaces">
                <span className="library-metric-icon library-metric-green" aria-hidden="true"><FolderOpen size={24} /></span>
                <h3>No workspaces yet</h3>
                <p>Give your first canvas a place to live.</p>
                <button type="button" onClick={() => workspaceNameInput.current?.focus()}><Plus size={16} aria-hidden="true" />Create your first workspace</button>
              </div> : <div className="library-table-scroll" role="region" aria-label="Workspace table" tabIndex={0}>
                <table className="library-table" aria-labelledby="workspaces-title">
                  <thead><tr><th scope="col">Name</th><th scope="col">Canvases</th><th scope="col">Elements</th><th scope="col">Visits</th><th scope="col">Last opened</th><th scope="col">Last edited</th></tr></thead>
                  <tbody>
                    {index?.workspaces.map(({ root, canvasCount, itemCount, modifiedAt }) => (
                      <tr key={root.id}>
                        <th scope="row">
                          <div className="library-workspace-name">
                            <a href={workspaceUrl(root.id)}><Layers2 size={15} /><span>{root.title}</span><ArrowRight size={14} /></a>
                            <button type="button" onClick={() => setEditingWorkspace(root)} aria-label={`Rename ${root.title}`} title="Rename workspace">
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </th>
                        <td>{canvasCount}</td><td>{itemCount}</td><td>{root.visitCount}</td>
                        <td>{root.lastVisitedAt ? dateFormat.format(root.lastVisitedAt) : 'Never'}</td>
                        <td>{dateFormat.format(modifiedAt)}</td>
                      </tr>
                    ))}
                    {!index?.workspaces.length && <tr><td colSpan={6} className="library-empty-row">{indexFailed ? 'Workspaces unavailable.' : 'Loading workspaces…'}</td></tr>}
                  </tbody>
                </table>
              </div>}
            </section>
            {index && !indexFailed && <WorkspaceFiles workspaces={index.workspaces.map(({ root }) => root)} />}
          </div>

          <div className="library-side-stack">
            <section className="library-card library-index" id="global-index" aria-labelledby="global-index-title">
              <div className="library-index-heading">
                <h2 id="global-index-title">Global index</h2>
                <span className="library-status" role="status">{index && !indexFailed && <Check size={12} aria-hidden="true" />}{indexFailed ? 'Unavailable' : index ? 'Up to date' : 'Loading index'}</span>
              </div>
              <p>{indexFailed ? 'Candor could not read local storage.' : 'Find a canvas or note in any workspace.'}</p>
              <div className="library-search">
                <label className="library-sr-only" htmlFor="library-search">Search all workspaces</label>
                <Search size={17} />
                <input id="library-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search all workspaces…" disabled={!index} />
              </div>
              {index && <CanvasTree
                roots={index.workspaces.map(({ tree }) => tree)}
                canvases={index.canvasEntries}
                hidden={Boolean(search)}
              />}
              {search && index && <div className="library-results">
                <p role="status">{results.length ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'No matches. Try a workspace, canvas, or note name.'}</p>
                {results.length > 0 && <ul>{results.map((entry) => <li key={entry.id}>
                  <a href={entry.href}><span><strong title={entry.title}>{entry.title}</strong><small>{entry.path || entry.kind}</small></span><span className="library-result-kind">{entry.kind}<ArrowUpRight size={14} /></span></a>
                </li>)}</ul>}
              </div>}
            </section>

            <aside className="library-card library-activity" id="activity" aria-labelledby="activity-title">
              <div className="library-card-heading"><h2 id="activity-title">Activity</h2></div>
              <div className="library-toggle" role="group" aria-label="Activity type">
                <button type="button" aria-pressed={activity === 'workspaces'} onClick={() => setActivity('workspaces')}>Workspaces</button>
                <button type="button" aria-pressed={activity === 'canvases'} onClick={() => setActivity('canvases')}>Canvases</button>
              </div>
              <ActivityList title="Most visited" entries={mostVisited} empty={index ? 'No visits yet.' : 'Activity unavailable.'} />
              <ActivityList title="Least viewed" entries={leastViewed} empty={index ? (activity === 'workspaces' ? 'No workspaces yet.' : 'No nested canvases yet.') : 'Activity unavailable.'} />
            </aside>
          </div>
        </div>
      </main>
      {editingWorkspace && <RenameWorkspaceDialog workspace={editingWorkspace} onDismiss={() => setEditingWorkspace(null)} />}
    </div>
  )
}

function RenameWorkspaceDialog({ workspace, onDismiss }: { workspace: CanvasRecord; onDismiss: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(workspace.title)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const title = name.trim()
  const canSave = Boolean(title) && title !== workspace.title && !saving

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    setSaving(true)
    setError('')
    try {
      await renameWorkspace(workspace.id, title)
      dialogRef.current?.close()
    } catch {
      setError('Candor could not rename this workspace. Try again.')
      setSaving(false)
    }
  }

  return (
    <dialog className="library-rename-dialog" ref={dialogRef} aria-labelledby="rename-workspace-title" onClose={onDismiss} onCancel={(event) => {
      if (saving) event.preventDefault()
    }}>
      <form onSubmit={saveName}>
        <h2 id="rename-workspace-title">Rename workspace</h2>
        <label htmlFor="rename-workspace-name">Workspace name</label>
        <input id="rename-workspace-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={workspaceNameMaxLength} required readOnly={saving} />
        {error && <p role="alert">{error}</p>}
        <div className="library-rename-actions">
          <button type="button" onClick={() => dialogRef.current?.close()} disabled={saving}>Cancel</button>
          <button type="submit" disabled={!canSave}>{saving ? 'Saving…' : 'Save name'}</button>
        </div>
      </form>
    </dialog>
  )
}

function CanvasTree({ roots, canvases, hidden }: { roots: CanvasIndexEntry[]; canvases: CanvasIndexEntry[]; hidden: boolean }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const branches = [...roots, ...canvases].filter((entry) => entry.children.length > 0)
  const allExpanded = branches.every((entry) => expanded.has(entry.id))

  function toggleBranch(id: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <nav className="library-browse" aria-labelledby="library-browse-title" hidden={hidden}>
      <div className="library-browse-heading">
        <h3 id="library-browse-title">Browse canvases</h3>
        {branches.length > 0 && <button type="button" onClick={() => setExpanded(new Set(allExpanded ? [] : branches.map((entry) => entry.id)))}>
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>}
      </div>
      {roots.length ? <div className="library-tree-scroll">
        <CanvasBranches entries={roots} expanded={expanded} onToggle={toggleBranch} />
      </div> : <p>Create a workspace to start browsing canvases.</p>}
    </nav>
  )
}

function CanvasBranches({ entries, expanded, onToggle }: {
  entries: CanvasIndexEntry[], expanded: ReadonlySet<string>, onToggle: (id: string) => void
}) {
  return <ul className="library-tree">
    {entries.map((entry) => {
      const isWorkspace = entry.kind === 'Workspace'
      const isExpanded = expanded.has(entry.id)
      const Icon = isWorkspace ? Layers2 : Square
      return <li key={entry.id}>
        <div className="library-tree-row">
          {entry.children.length > 0 ? (
            <button type="button" aria-expanded={isExpanded} aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${entry.title}`} onClick={() => onToggle(entry.id)}>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          ) : <span className="library-tree-spacer" />}
          <a href={entry.href}>
            <Icon size={15} aria-hidden="true" />
            <span className={isWorkspace ? 'library-tree-workspace' : undefined}>{entry.title}</span>
            <ArrowUpRight size={14} className="library-tree-open" aria-hidden="true" />
          </a>
        </div>
        {isExpanded && entry.children.length > 0 && <CanvasBranches entries={entry.children} expanded={expanded} onToggle={onToggle} />}
      </li>
    })}
  </ul>
}

function ActivityList({ title, entries, empty }: { title: string; entries: CanvasIndexEntry[]; empty: string }) {
  return <section className="library-ranking">
    <h3>{title}</h3>
    {entries.length ? <ul>{entries.map((entry) => <li key={entry.id}>
      <a href={entry.href}><span><strong>{entry.title}</strong>{entry.path && <small>{entry.path}</small>}</span><small>{entry.visits} {entry.visits === 1 ? 'visit' : 'visits'}</small></a>
    </li>)}</ul> : <p>{empty}</p>}
  </section>
}
