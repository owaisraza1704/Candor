Candor is a personal knowledge app where users organize freeform canvases into multiple named workspaces. The landing page explains the product through an example canvas and leads to a dashboard for creating, tracking, and opening workspaces and finding content across them. The landing page and dashboard adapt to narrow screens. Authoring takes place on the canvas.

# Canvas hierarchy and editing

**FR-01 — Independent canvases.** Each workspace has its own root canvas. Users can create a named child canvas inside any canvas and position its frame freely. Every child supports the same editing and nesting capabilities as its parent. Each canvas has a stable identity, its own unbounded coordinate space, its own content and appearance, and a path through its ancestors. The product imposes no fixed maximum canvas count or nesting depth.

**FR-02 — Child canvas previews.** A child canvas appears as a frame in its parent and shows a preview of its contents. Editing the child updates the preview shown in the parent. Users can move the frame without changing the layout inside the child.

**FR-03 — Editing tools.** The toolbar offers Draw, Text, Text Box, Line, Arrow, and Canvas. Draw provides fine, pen, and marker widths, preset colors, and a color picker. Text places a plain label. Text Box places a note with a separate title, scrollable multiline body, and configurable fill. Both text tools offer color, size, and font presets before placement and when selected. Line and Arrow connect two points by dragging. Canvas creates a sub-canvas. Select, Pan, Image, Erase, Undo, and Redo remain available for editing and navigation.

Clicking an active tool with options hides its options. Clicking it again reopens them. Selecting an element shows a Delete button above the toolbar. Delete removes the selected element and Undo restores it. Erase displays an eraser cursor over the canvas.

Existing text boxes retain their titles and body text. A box without a title is labeled Untitled text box in the index. Plain text uses its content as the index label and can be found through global search.

**FR-04 — Canvas appearance.** The Background tool sets a canvas's color from standard light presets or a custom color picker and switches between dotted, plain, and grid patterns. Background settings are saved independently for each canvas. A new child starts with its parent's backdrop and can be styled separately. Ruled backgrounds and wallpapers remain possible later additions.

# Navigation

**FR-05 — Zoom and direct entry.** Zooming within the active canvas changes magnification while preserving its content and layout. A deliberate zoom into a child frame past an entry threshold opens that child. Zooming out past an exit threshold returns to the immediate parent. Double-clicking a child frame opens it directly. Entry and exit use a smooth transition, and the root canvas has no parent to exit to.

**FR-06 — Breadcrumbs, Back, and minimap.** The product header links to the landing page through the Candor brand and to the dashboard through Workspaces. The editor shows the current canvas by name and lets users jump directly to any ancestor in the breadcrumb path. Back returns to the previous canvas in navigation history and restores that view's pan position and zoom. The minimap starts closed and slides in from the right edge when the user selects the arrow. It shows all elements on the active canvas, including those outside the current view, and outlines the visible area. Clicking, tapping, or dragging on the map centers the canvas view on the chosen location at the current zoom. Arrow keys move the view while the map has focus.

# Indexing and search

**FR-07 — Element index.** The active canvas has an Element index drawer on the right edge below the minimap. Both drawers start closed and can open independently. The index lists immediate elements by type with counts. A direct sub-canvas can expand one level to show its immediate contents while the active canvas stays open. Text boxes use their titles as index labels. Long labels stay on one line and end in an ellipsis when needed. Unnamed drawings receive display labels such as Drawing 1 and Drawing 2 for each canvas. Selecting a main index entry centers and briefly highlights the item or child frame. Candor updates the index automatically as content changes.

**FR-08 — Global index and search.** The dashboard shows the index status and counts of indexed canvases and items across all local workspaces. Users can find workspaces and nested canvases by name, text boxes by title or body, and images by their available labels. Results show the item type and workspace path. Selecting a canvas result opens it directly. Selecting an element result opens its containing canvas, brings the element into view, and temporarily highlights it. Indexing requires no manual tags or categories.

The global index also lists workspaces and their nested canvases as a tree. Users can expand a branch or expand all branches from the dashboard, then open any workspace or canvas directly. Notes, drawings, and other canvas elements appear in search results.

# Canvas activity and dashboard

**FR-09 — Activity.** Each entry into a workspace from outside its editor counts as one workspace visit, including entry through a global result. Opening a nested canvas counts as a canvas visit. An element result can open its containing canvas. Previews, dashboard views, and minimap navigation do not count. Rankings use saved lifetime visits, include zero visits in the least viewed list, and omit zero visits from the most visited list.

**FR-10 — Dashboard.** `/app` opens the dashboard. Users can create a named workspace and track all workspaces in a table showing their canvas and element counts, visits, last opened time, and last edited time. Each row opens the workspace's root canvas and offers a rename action. Renaming updates the workspace name in the dashboard, index, and editor, while preserving its link and canvas tree. The dashboard shows separate most visited and least viewed rankings for workspaces and nested canvases. Root canvas activity appears under Workspaces. The editor offers a way back to the dashboard. An existing canvas tree appears as a workspace with its content and layout intact.

The dashboard offers direct navigation to the overview, global index, activity, and workspace files. Its overview displays current totals for workspaces, canvases, and indexed elements. The empty state offers an action that focuses the workspace creation form.

The landing page, dashboard, and canvas editor share the Candor wordmark, typography, and palette. The editor highlights the active tool and labels the Map and Index tabs. Canvas backgrounds and patterns continue to follow each canvas's own settings.

# Saving and portability

**FR-11 — Autosave and edit history.** Candor automatically saves content, positions, nesting, and appearance. Users can close and reopen the workspace and recover their saved work. Undo and redo apply to canvas edits.

**FR-12 — Import and export.** The Workspace files section of the dashboard lets users export a saved workspace as a Candor JSON file or import a file. Import opens a separate copy with its canvas hierarchy, element positions, and appearance intact.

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

8. Open the right-edge minimap with elements in opposite offscreen corners. Check that both elements appear, the rectangle reflects the visible area, and selecting either element on the map centers it at the existing zoom. Pan, zoom, and resize the editor to verify that the outline follows the viewport.

9. Open the minimap and Element index from their right-edge tabs. Verify both can stay open, the index counts update when an element is added, and entering a sub-canvas shows that canvas's own elements.

10. Expand a sub-canvas in the Element index. Verify its immediate elements appear, the editor stays on the current canvas, and any deeper sub-canvas appears as a single entry. Verify unnamed drawings have numbered display labels within each canvas.

11. Add a long title and body to a text box. Verify the index uses the title, truncates it within the drawer, and keeps its width as the body changes. Reload and verify both fields persist and both remain searchable from the dashboard.

12. Open a nested canvas and use its breadcrumb to return to an ancestor. Use Workspaces to return to the dashboard and Candor to return home. From the dashboard, export and re-import a workspace through Workspace files.

13. Draw with different brush widths and colors, drag a line and an arrow, and place a plain text label and a filled text box. Change the font, size, and color of both text items. Set different colors and patterns on the root and a child canvas. Reload to verify the content and styles persist, and find both text types with global search.
