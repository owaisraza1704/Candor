Candor is a personal knowledge app where users organize freeform canvases into multiple named workspaces. The landing page leads to a dashboard for creating, tracking, and opening workspaces and finding content across them. Authoring takes place on the canvas.

# Canvas hierarchy and editing

**FR-01 — Independent canvases.** Each workspace has its own root canvas. Users can create a named child canvas inside any canvas and position its frame freely. Every child supports the same editing and nesting capabilities as its parent. Each canvas has a stable identity, its own unbounded coordinate space, its own content and appearance, and a path through its ancestors. The product imposes no fixed maximum canvas count or nesting depth.

**FR-02 — Child canvas previews.** A child canvas appears as a frame in its parent and shows a preview of its contents. Editing the child updates the preview shown in the parent. Users can move the frame without changing the layout inside the child.

**FR-03 — Editing tools.** A floating toolbar provides select, pan, new canvas, text, freehand, image, line, curve, arrow, shapes, and eraser tools. Users can place, select, move, edit, and remove elements and connect items with lines or arrows. Selection reveals the applicable formatting controls. The canvas keeps the arrangement the user creates.

**FR-04 — Canvas appearance.** Users can customize each canvas independently with a background color, plain, dotted, grid, or ruled backgrounds, and a wallpaper. Users can adjust applicable element appearance, including text color, typography, borders, opacity, line thickness, curvature, and arrowheads.

# Navigation

**FR-05 — Zoom and direct entry.** Zooming within the active canvas changes magnification while preserving its content and layout. A deliberate zoom into a child frame past an entry threshold opens that child. Zooming out past an exit threshold returns to the immediate parent. Double-clicking a child frame opens it directly. Entry and exit use a smooth transition, and the root canvas has no parent to exit to.

**FR-06 — Breadcrumbs, Back, and minimap.** Breadcrumbs show the path to the current canvas and let users jump directly to any ancestor. Back returns to the previous canvas in navigation history and restores that view's pan position and zoom. Each canvas has a collapsible minimap that shows its contents and the current viewport and lets users navigate within it.

# Indexing and search

**FR-07 — Local index.** Each canvas has a collapsible index of its immediate contents, grouped by type with counts. It lists direct child canvases without including their contents. Candor derives labels from available content, such as a text heading or opening words, or an image caption or filename. Selecting an entry centers the viewport on the item or child frame and temporarily highlights it. Candor updates the index automatically as content changes.

**FR-08 — Global index and search.** The dashboard shows the index status and counts of indexed canvases and items across all local workspaces. Users can find workspaces and nested canvases by name, text by its content, and images by their available labels. Results show the item type and workspace path. Selecting a canvas result opens it directly. Selecting an element result opens its containing canvas, brings the element into view, and temporarily highlights it. Indexing requires no manual tags or categories.

The global index also lists workspaces and their nested canvases as a tree. Users can expand a branch or expand all branches from the dashboard, then open any workspace or canvas directly. Notes, drawings, and other canvas elements appear in search results.

# Canvas activity and dashboard

**FR-09 — Activity.** Each entry into a workspace from outside its editor counts as one workspace visit, including entry through a global result. Opening a nested canvas counts as a canvas visit. An element result can open its containing canvas. Previews, dashboard views, and minimap navigation do not count. Rankings use saved lifetime visits, include zero visits in the least viewed list, and omit zero visits from the most visited list.

**FR-10 — Dashboard.** `/app` opens the dashboard. Users can create a named workspace and track all workspaces in a table showing their canvas and element counts, visits, last opened time, and last edited time. Each row opens the workspace's root canvas and offers a rename action. Renaming updates the workspace name in the dashboard, index, and editor, while preserving its link and canvas tree. The dashboard shows separate most visited and least viewed rankings for workspaces and nested canvases. Root canvas activity appears under Workspaces. The editor offers a way back to the dashboard. An existing canvas tree appears as a workspace with its content and layout intact.

# Saving and portability

**FR-11 — Autosave and edit history.** Candor automatically saves content, positions, nesting, and appearance. Users can close and reopen the workspace and recover their saved work. Undo and redo apply to canvas edits.

**FR-12 — Import and export.** Users can export the workspace they are editing as a Candor JSON file. Import opens a separate copy with its canvas hierarchy, element positions, and appearance intact.

# Release scope decisions

- **Attachments, rich text, backups, and saved views across sessions.** The notes list these as core and also call them recommendations. Decide whether the first release includes general file attachments, inline rich-text formatting, dedicated backup and restore, and per-canvas pan and zoom restored after reopening. Image insertion, contextual styling, autosave, import and export, and camera restoration on Back are included in the draft.

- **Zoom interaction.** Define what signals entry intent, the entry and exit thresholds, and where zoom-out places the user in the parent canvas.

- **Canvas removal.** Define what happens to a child canvas and its descendants when the user removes its frame. Confirm any restore behavior.

- **Operating model.** Confirm whether all core workflows must work offline and whether an account is needed. Offline operation appears in the notes as a recommendation.

Cloud sync and collaboration are future features. Semantic zoom and alternate views of canvas content are outside the initial scope. Core workflows have no AI dependency.

# Acceptance scenarios

1. Create three levels of nested canvases. Place content in the deepest canvas, edit it, and verify its preview updates in its parent. Pan beyond the starting area and verify the canvas still accepts new elements.

2. Zoom normally within a canvas, cross the entry threshold on a child, and zoom out to its parent. Enter again by double-clicking, jump to an ancestor using the breadcrumb, and use Back to verify that the prior view's pan and zoom are restored.

3. Add a note to a grandchild canvas. Verify that it appears in that canvas's local index, that its parent lists the child frame, and that a dashboard search for words from the note opens and highlights the note at the correct path.

4. Create two named workspaces and add a note to a nested canvas. Return to the dashboard and open the note through global search. Verify that the workspace and nested canvas appear in their respective rankings and that the note appears in search results.

5. Edit and move an element, undo and redo the edit, and reopen after autosave. Export and import the workspace and verify the hierarchy, content, positions, and appearance.

6. Expand a workspace in the global index, expand all branches, and open a canvas three levels deep from the tree. Verify that its breadcrumbs show the correct path and that browsing the tree stays on the dashboard until a canvas link is selected.

7. Rename a workspace with a nested canvas, reload the dashboard, and open the original workspace link. Verify that the table, global index, and editor show the new name and the nested canvas is still present.
