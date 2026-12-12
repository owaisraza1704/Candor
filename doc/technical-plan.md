# Candor — Technical Plan

> The canvas is the product. Everything else is infrastructure around it.

**Status:** Proposed technical architecture, following the confirmed web-first product direction.

**Companion document:** [project-idea-requirement.md](./project-idea-requirement.md)

## 1. Technical objective

Candor is a canvas-first personal knowledge application. The canvas is the primary interaction surface, not an optional view of a document or database. Users should be able to write, draw, paste images, create text boxes, connect ideas and create independent child canvases anywhere on the active canvas.

The first implementation will be a **web application**. Native desktop and mobile applications are not part of the initial scope.

### Confirmed product constraints

- Effectively infinite two-dimensional canvas space in every direction, subject to practical device and numerical limits.
- Unlimited recursive canvases, each with its own coordinate system and content.
- Zoom into a child canvas to enter it; zoom out to return to its parent.
- Preserve the user's spatial arrangement; no semantic zooming, automatic rearrangement or alternate note layouts.
- Minimal, Allume-inspired editing interface, with an automatic local index and minimap on each canvas.
- Dashboard with workspace creation, a workspace table, a global index, and visit rankings for rediscovery.

### Proposed engineering principles

- Develop the canvas engine as an independent, reusable module.
- Build a modular frontend monolith, not microservices.
- Prefer browser-local persistence initially; do not require a backend to exercise the core experience.
- Keep the domain model independent of the rendering implementation and storage adapter.
- Validate interaction quality before expanding the product's feature set.

## 2. Proposed web-first technology stack

| Layer | Candidate technology | Purpose |
| --- | --- | --- |
| Application framework | React + TypeScript | Interface and editor components |
| Build tooling | Vite | Development server and bundling |
| Canvas engine | Custom hybrid DOM + SVG | Spatial rendering, interactions and recursive navigation |
| Rich-text editor | TipTap | Editable text boxes and formatted content |
| Freehand drawing | Perfect Freehand | Smooth stroke geometry |
| State management | Zustand | Editor, camera, selection and application state |
| Browser storage | IndexedDB + Dexie.js | Persistent canvases, elements, assets and visit history |
| Styling | Tailwind CSS | Minimal, responsive interface |
| Icons | Lucide | Compact, consistent controls |
| Testing | Vitest + Playwright | Unit, integration and browser interaction tests |
| Deployment | Static web hosting | Browser-based access |
| Backend | None initially | Avoid premature server complexity |

These are candidates, not locked dependencies. Custom rendering and local-first persistence should be validated before final adoption. Check current dependency licenses, especially for any production canvas SDK.

## 3. High-level architecture

```mermaid
flowchart TD
    UI[React application] --> Engine[Reusable canvas engine]
    Engine --> Camera[Camera and coordinates]
    Engine --> Geometry[Geometry and hit testing]
    Engine --> Tools[Editing tools and selection]
    Engine --> Rendering[Hybrid rendering]
    Engine --> Navigation[Recursive canvas navigation]
    Engine --> History[Undo and redo]
    UI --> Index[Knowledge index and search]
    UI --> Minimap[Minimap]
    UI --> Dashboard[Dashboard and visit analytics]
    Engine --> Domain[Shared canvas and element model]
    Index --> Domain
    Minimap --> Domain
    Dashboard --> Domain
    Domain --> Repos[Storage repositories]
    Repos --> DB[(IndexedDB via Dexie)]
    Repos --> Assets[Local image assets]
```

The editor features consume the engine and shared domain model. The canvas engine must not depend on the dashboard, index, analytics or a specific persistence technology. Storage should be accessed through adapters or repositories rather than embedded into rendering components.

Each canvas is an independent scene handled by the same engine; nested canvases are not recursively mounted full editors.

## 4. Canvas engine architecture

### 4.1 Responsibilities

The engine owns or coordinates:

- World and screen coordinate transformations.
- Camera position, panning and cursor-centered zoom.
- Element placement, rendering, hit testing and selection.
- Dragging, resizing and rotation.
- Text, image, drawing and connection tools.
- Layering and element stacking order.
- Editing history and undo/redo.
- Entering and exiting child canvases.

### 4.2 Hybrid rendering approach

Use DOM elements for content requiring native browser interaction, and SVG for vector graphics. All world-space renderers use a shared camera transformation.

| Logical layer | Content |
| --- | --- |
| Background | Solid color, CSS grid, dots, wallpaper |
| Graphics | SVG straight lines, Bézier curves, arrows and freehand strokes |
| Content | Positioned HTML text, TipTap editors, images and child-canvas previews |
| Interaction | Selection boxes, resize handles, cursor and tool feedback |

These are logical responsibilities, **not mandatory fixed stacking groups**. Text, images and drawings must be able to appear in user-defined z-order. The implementation should avoid a rigid split that prevents drawings from appearing above images or notes.

| Element | Rendering mechanism |
| --- | --- |
| Plain text | HTML |
| Rich-text box | HTML + TipTap |
| Image | HTML image element |
| Child canvas | HTML preview component |
| Freehand stroke | SVG path generated from stroke geometry |
| Straight line | SVG line or path |
| Curved line | SVG Bézier path |
| Arrow | SVG path and arrowhead |
| Background | CSS |
| Selection controls | HTML or SVG |
| Minimap | Simplified SVG or HTML Canvas rendering |

This approach retains browser-native text selection, copy/paste and editing, rather than recreating them in a pixel-only canvas.

### 4.3 Custom engine versus existing SDK

| Capability | tldraw SDK | Custom hybrid engine |
| --- | --- | --- |
| Infinite pan/zoom | Built in | Implement |
| Selection and resizing | Built in | Implement |
| Drawing tools | Built in | Implement |
| Undo/redo | Built in | Implement |
| Custom React content | Supported | Full control |
| Recursive canvas navigation | Custom integration | Full control |
| Initial development speed | Faster | Slower |
| Production licensing | Appropriate license required | Own engine; review dependency licenses |

**Proposed approach:** prototype the custom hybrid engine and compare it against tldraw before committing. Excalidraw is also a useful interaction benchmark and open-source reference, but its drawing-oriented rendering may require substantial adaptation for rich-text boxes and nested previews.

Do not underestimate selection, resizing, snapping, hit testing, clipboard support, keyboard interactions and history. These are significant engineering work, even with a simple interface.

## 5. Coordinate system and camera

Every canvas has its own world-space coordinate system. Elements have persistent world coordinates, independent of the current viewport. The viewport displays a transformed subset of that world.

- **World coordinates:** persistent positions of elements.
- **Screen coordinates:** positions in the active editor viewport.
- **Camera:** translation and scale connecting the two coordinate systems.

Illustrative coordinate convention:

```ts
interface Point {
  x: number;
  y: number;
}

interface CameraState {
  x: number; // screen translation in viewport-local pixels
  y: number;
  zoom: number;
}

function worldToScreen(p: Point, camera: CameraState): Point {
  return {
    x: p.x * camera.zoom + camera.x,
    y: p.y * camera.zoom + camera.y,
  };
}

function screenToWorld(p: Point, camera: CameraState): Point {
  return {
    x: (p.x - camera.x) / camera.zoom,
    y: (p.y - camera.y) / camera.zoom,
  };
}
```

Pointer positions must be converted from viewport-local screen space to world space before creating or editing elements. Panning and zooming must not change saved element coordinates. Cursor-centered zoom should keep the world point beneath the cursor fixed on screen.

This coordinate convention is an illustrative implementation detail, not a finalized API. Hit testing, drawing, selection and the minimap should share the same transform utilities.

## 6. Fundamental data model

Use stable IDs and a flat, normalized representation instead of storing entire child scenes recursively inside their parents.

```ts
type ElementType =
  | "text"
  | "image"
  | "canvas"
  | "freehand"
  | "line"
  | "curve"
  | "arrow";

interface CanvasElement {
  id: string;
  canvasId: string;
  type: ElementType;

  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;

  style: ElementStyle;
  data: ElementData;

  createdAt: number;
  updatedAt: number;
}

interface Canvas {
  id: string;
  parentCanvasId: string | null;
  title: string;
  background: CanvasBackground;
  camera: CameraState;
  createdAt: number;
  updatedAt: number;
  visitCount: number;
  lastVisitedAt: number | null;
}
```

`ElementStyle`, `ElementData` and `CanvasBackground` are placeholders for type-specific definitions to be designed during implementation. A discriminated union is a candidate for enforcing valid element payloads.

### 6.1 Child canvas representation

Creating a nested canvas involves two records:

1. A new independent canvas entity, linked to its parent.
2. A canvas-type element in the parent scene, whose payload references the new canvas ID.

```text
Canvas A
├── Text element
├── Image element
└── Canvas element ─── targetCanvasId: B
                         │
                         ▼
                      Canvas B
                      ├── Drawing element
                      ├── Text element
                      └── Canvas element ─── targetCanvasId: C
```

Parent-child creation, movement and deletion should preserve referential integrity. Reject containment cycles. Load the current scene and necessary visible child previews, rather than mounting every descendant.

### 6.2 Supporting entities

Proposed supporting records:

| Entity | Purpose |
| --- | --- |
| Workspace | Root canvas and workspace settings |
| Asset | Image/file blob reference and metadata |
| Visit event | Canvas ID and intentional entry timestamp; optional duration |
| Search/index record | Searchable element label/content, owner canvas and element ID |

Avoid duplicating large binary assets inside each element record. The visit counter can be maintained from visit events or transactionally alongside them; choose one consistent source of truth.

## 7. Recursive canvas navigation

Each child canvas appears as a movable, resizable preview within its parent. The preview represents the child's content but does not create a separate full editor instance.

### Expected behavior

- Normal panning and zooming operate within the active scene.
- Deliberate zooming into a child preview enters the referenced canvas.
- Deliberate zooming out beyond the exit threshold returns to its parent.
- Returning restores the relevant parent camera context.
- A breadcrumb path provides a secondary way to navigate ancestors.
- A proposed double-click action offers a direct entry alternative.

```mermaid
stateDiagram-v2
    [*] --> ParentCanvas
    ParentCanvas --> ChildCanvas: Deliberate zoom into child
    ChildCanvas --> ParentCanvas: Zoom out beyond exit threshold
    ChildCanvas --> DeeperCanvas: Deliberate zoom into child
    DeeperCanvas --> ChildCanvas: Zoom out beyond exit threshold
```

The engine must distinguish normal magnification from navigation. Thresholds, focus conditions, animation and gesture behavior should be validated interactively. This is not semantic zooming: element content and layout remain as authored.

Use lightweight, cached child previews to avoid recursively rendering entire workspaces. Preview invalidation and updates must reflect edits to child canvases.

## 8. Creative tools and editing

Initial toolbar:

- Select and pan.
- Add child canvas.
- Add free-positioned text and rich-text boxes.
- Paste or upload an image.
- Freehand drawing.
- Straight lines, curved lines and arrows/connections.
- Canvas background settings.

Text formatting and element-specific controls should be contextual. Editing text should not unintentionally trigger canvas dragging or keyboard shortcuts. Images pasted from the clipboard should remain available after reload.

Suggested interaction work includes drag/resize/rotate, selection handles, layering, undo/redo and keyboard shortcuts. Exact selection, snapping, connector and eraser behavior remains to be specified.

## 9. Browser-local persistence

Use IndexedDB through Dexie.js as the initial storage candidate.

Persist canvas metadata, elements, camera state, local assets, visit history and workspace settings. Store or derive the searchable index from persisted content.

Requirements and reliability recommendations:

- Autosave and restore the workspace on reload.
- Preserve canvas relationships, coordinates, themes and image blobs.
- Use transaction boundaries for compound operations such as child-canvas creation.
- Separate storage repositories from the editor's transient interaction state.
- Provide workspace export/import and a reliable backup mechanism.
- Request persistent browser storage where supported, and communicate storage limits and failures.

**Important limitation:** IndexedDB is browser- and origin-specific. Data may be removed through clearing site data, private browsing restrictions or storage eviction. Persistent storage requests do not replace backups. A locally stored workspace will not automatically synchronize across browsers or devices.

No server, accounts or cloud sync are required for the initial proof of concept. Cloud storage and cross-device synchronization are later architecture decisions.

## 10. Minimap and knowledge indexing

### 10.1 Minimap

Show the minimap in a collapsible right-edge drawer. Fit the active canvas's element bounds and its visible viewport into an SVG view box. Measure the canvas area so the viewport outline tracks resizing as well as pan and zoom.

Convert the position of a click or drag from screen coordinates to world coordinates using the SVG transform. Center the camera on that point at the current zoom.

### 10.2 Local index

The Element index opens from a separate right-edge tab below the minimap. It lists the active canvas's immediate elements and counts by type:

- Child canvases.
- Text and text boxes.
- Images.
- Drawings.
- Lines and connections.

Use each text box's title as its index label and keep its body searchable in the global index. Long labels are clipped to one line with an ellipsis. Unnamed drawings, lines, and arrows use numbered display labels for each canvas. Selecting a main index entry focuses and temporarily highlights its element. Expanding a direct sub-canvas lists its immediate contents in the drawer at a single level of indentation.

### 10.3 Global index

The dashboard index covers every saved workspace, canvas, and nested item. The index is derived from a live IndexedDB query. A browse tree follows the saved parent canvas relationships, with a direct link for each workspace and canvas. Search results give the owning workspace and canvas path. Selecting an item opens the correct canvas and focuses the target.

The proposed index should update after creation, content edits, movement, renaming and deletion. Indexing must not depend on whether a canvas is mounted or has ever been visited. Select a browser-compatible search strategy during implementation; SQLite FTS5 is not assumed for the web MVP.

## 11. Visit analytics and dashboard

Each named workspace is identified by the stable ID of its root canvas. Existing roots appear in the workspace table without a storage migration. The table aggregates canvas and element counts and the latest edit for each tree. The editor loads the selected tree, and saved changes are scoped to that tree.

Opening a workspace from outside its editor increments its visit count. Opening a nested canvas increments that canvas's visit count. Activity ranks workspaces and nested canvases by lifetime visits, including unopened entries in the least viewed lists.

## 12. Performance and interaction quality

The highest-risk engineering work is the canvas experience itself.

- Avoid remounting full rich-text editors for every offscreen element.
- Load active scene data and visible preview assets on demand.
- Evaluate viewport culling for large scenes and efficient geometry lookup when necessary.
- Cache nested previews instead of recursively mounting descendants.
- Coordinate SVG, DOM and interaction geometry without sacrificing arbitrary z-order.
- Avoid unnecessary persistent writes on each pointer-move event; keep transient interactions separate from committed edits.
- Handle text editing focus, pan/zoom gestures and keyboard shortcuts consistently.
- Benchmark rendering, interaction latency and nested navigation before settling on an engine.

These are proposed strategies, not measured performance results. Establish test scenes and performance budgets after the first prototype.

## 13. Development roadmap

### Phase 1 — Canvas foundation

- [ ] Infinite world coordinate system.
- [ ] Smooth pan and cursor-centered zoom.
- [ ] Background rendering.
- [ ] Element positioning.
- [ ] Selection and hit testing.
- [ ] Drag, resize and rotate.

### Phase 2 — Creative tools

- [ ] Free-positioned text.
- [ ] Rich-text boxes.
- [ ] Image upload and clipboard paste.
- [ ] Freehand drawing.
- [ ] Straight and curved lines.
- [ ] Arrows and connections.
- [ ] Contextual formatting.
- [ ] Undo and redo.

### Phase 3 — Recursive canvases

- [ ] Create independent child canvases.
- [ ] Child canvas previews.
- [ ] Zoom into a child canvas.
- [ ] Zoom out to the parent canvas.
- [ ] Restore camera position.
- [ ] Breadcrumb navigation.

### Phase 4 — Persistence

- [ ] IndexedDB storage and repository layer.
- [ ] Autosave.
- [ ] Restore workspace on reload.
- [ ] Image asset persistence.
- [ ] Workspace export and import.

### Phase 5 — Discoverability

- [ ] Interactive minimap.
- [ ] Automatic local canvas index.
- [ ] Global workspace index.
- [ ] Content search and element focus.

### Phase 6 — Dashboard

- [ ] Canvas visit tracking.
- [ ] Recently visited canvases.
- [ ] Most and least visited canvases.
- [ ] Forgotten canvas discovery.
- [ ] Workspace navigation.

The phases describe a proposed build order, not completed work. Prototype nested navigation early rather than deferring this high-risk interaction until all creative tools are complete.

## 14. Suggested repository structure

```text
candor/
├── doc/
│   ├── project-idea-requirement.md
│   ├── technical-plan.md
│   └── architecture.md          # optional future detailed design
├── src/
│   ├── app/
│   ├── core/
│   │   └── canvas/
│   │       ├── engine/
│   │       ├── camera/
│   │       ├── coordinates/
│   │       ├── geometry/
│   │       ├── rendering/
│   │       ├── selection/
│   │       ├── interactions/
│   │       ├── tools/
│   │       ├── elements/
│   │       ├── history/
│   │       └── navigation/
│   ├── features/
│   │   ├── editor/
│   │   ├── dashboard/
│   │   ├── minimap/
│   │   ├── knowledge-index/
│   │   ├── search/
│   │   ├── analytics/
│   │   └── themes/
│   ├── storage/
│   │   ├── database/
│   │   ├── repositories/
│   │   └── assets/
│   ├── stores/
│   ├── components/
│   ├── hooks/
│   ├── types/
│   └── utils/
├── tests/
├── public/
└── package.json
```

Start with only the modules actually needed. The directory tree expresses boundaries, not a requirement to scaffold empty folders or overengineer the prototype.

## 15. Testing strategy and acceptance criteria

Use Vitest for coordinate transformations, geometry, navigation state, domain integrity and index/visit logic. Use Playwright for browser interaction flows and persistence across reloads.

Core acceptance scenarios:

- Pan and zoom around distant positive and negative world coordinates without moving the underlying elements.
- Create, edit, move and resize text and image elements at arbitrary positions.
- Draw freehand strokes and straight/curved connectors in world space.
- Create a child canvas, enter it through zoom, add another child and return to the correct ancestor.
- Restore the parent camera after exiting a child.
- Retain canvas contents, themes, assets and relationships after reload.
- Find an offscreen element using the minimap or local index.
- Find a deeply nested element from the global index and focus it.
- Count intentional canvas entries without counting previews or background indexing.
- Export a workspace and import it without losing content or relationships.
- Maintain usable interactions in representative large workspaces; quantitative budgets to be determined by benchmarking.

## 16. Out of scope for the initial implementation

- Native desktop packaging (Tauri/Electron) and native mobile apps.
- Authentication, user accounts and payment infrastructure.
- Backend APIs, microservices, PostgreSQL, Redis, Celery and server deployment.
- Cloud sync and real-time collaboration.
- AI-dependent features and complex permission systems.
- Semantic zooming and alternate content views (excluded by product design, not simply deferred).
- Notion-style feature overload or mandatory organizational structures.

## 17. Open technical decisions

| Decision | Current position |
| --- | --- |
| Canvas engine | Custom DOM/SVG prototype; compare against tldraw |
| Rich text | TipTap candidate; validate transformed editing and focus |
| Browser storage | IndexedDB/Dexie candidate; test quotas, exports and recovery |
| Recursive navigation | Confirmed behavior; thresholds and transitions unresolved |
| Child previews | Cached lightweight previews proposed; rendering and invalidation details unresolved |
| Search | Browser-compatible strategy not finalized |
| Visit counting | Intentional openings required; session and deduplication rules unresolved |
| Interoperability | Export/import required for reliable backups; final format unresolved |
| Performance | Benchmark before setting numerical targets |

## 18. First milestone — the heart of Candor

Open the web development server (for example, `localhost:5173`) directly into an infinite canvas with a minimal floating toolbar. No dashboard, account or backend is needed.

Demonstrate the core workflow: write anywhere, draw, paste an image, move content, create a child canvas, zoom into it and zoom back to the parent while preserving the spatial context.

If this interaction feels as fluid as Excalidraw and as intuitive as Allume, the project has a meaningful technical foundation for persistence, indexing and analytics.

## 19. References for evaluation

- [Allume](https://allume.com/) — visual and recursive navigation reference.
- [DeepNotes source code](https://github.com/DeepNotesApp/DeepNotes) — nested canvas implementation reference; AGPL licensing considerations apply.
- [Excalidraw source code](https://github.com/excalidraw/excalidraw) — infinite-canvas interactions and drawing reference.
- [tldraw documentation](https://tldraw.dev/) — SDK and custom shape alternative; verify current production licensing.
- [Dexie.js documentation](https://dexie.org/) — IndexedDB wrapper.

This plan records the web-first architecture discussed for Candor. It is not a benchmark report, a final dependency decision or a claim that the application has already been implemented.
