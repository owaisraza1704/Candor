# Spatial Knowledge — Infinite Canvas Note-Taking App

> **Think freely. Find everything.**
>
> A minimalist, canvas-first personal knowledge application combining Allume-inspired nested boards, Excalidraw-like infinite space, automatic indexing and canvas engagement history.

- **Stage:** Product idea / concept exploration; development not yet committed.
- **Working category:** Recursive Spatial Knowledge Management.
- **Product name:** Undecided; Spatial Knowledge is a working title.
- **Source:** [Notion product concept](https://app.notion.com/p/423f00c90abf8112860edb32feddb921), based on the original idea and refinements discussed in November 2026.
- **Scope convention:** Confirmed requirements describe the intended product. Suggested interactions, engineering choices and delivery plans remain proposals, not final decisions.

## Contents

1. [Origin and problem statement](#1-origin-and-problem-statement)
2. [Confirmed product requirements](#2-confirmed-product-requirements)
3. [Experience and interface](#3-experience-and-interface)
4. [Explicit exclusions and product boundaries](#4-explicit-exclusions-and-product-boundaries)
5. [Market landscape and positioning](#5-market-landscape-and-positioning)
6. [Suggested engineering direction](#6-suggested-engineering-direction)
7. [Proposed delivery plan](#7-proposed-delivery-plan)
8. [Open decisions and acceptance criteria](#8-open-decisions-and-acceptance-criteria)
9. [Product principles and success measures](#9-product-principles-and-success-measures)

## 1. Origin and problem statement

The idea originates from firsthand frustration with Notion and Obsidian:

- Markdown/document-first notes force thoughts into a top-to-bottom sequence. There is little freedom to place content left, right or anywhere relative to other ideas.
- Nested pages hide valuable information deeper and deeper; users lose track of what they have captured.
- Feature overload creates unnecessary friction, especially when most advanced options are never used.
- Existing whiteboards provide spatial freedom, but a knowledge workspace also needs reliable navigation, indexing and rediscovery.

The goal is not another document editor or whiteboard. It is a personal space for thinking, learning, drawing, connecting and retrieving knowledge without manually maintaining an organizational system.

**Design principle:** Freedom in creation. Structure in retrieval. The user's spatial arrangement is part of their knowledge and must never be automatically rearranged.

## 2. Confirmed product requirements

### 2.1 Recursive infinite canvases

- Every note-taking page is a canvas. No distinct Markdown document or folder is required for creating knowledge.
- Each canvas has its own effectively infinite two-dimensional coordinate space, independent of its parent's dimensions.
- Any canvas may contain text, images, drawings, connections and other canvases.
- Sub-canvases are independently navigable pages, not just visual groups; a parent displays a visual preview of a child.
- Unlimited canvas count and nesting depth: no artificial plan or product limit; practical storage and performance constraints still apply.
- Preserve user-defined placement, size and organization of content.

### 2.2 Navigation

- Pan and zoom freely inside the current canvas.
- Zoom into a child canvas to enter it; zoom out of a canvas to return to its parent. This is canvas navigation, not semantic zooming or changing content at different magnifications.
- Every canvas has a minimap on the right showing the occupied area and current viewport, so users do not get lost in the infinite space.

**Suggested supporting interactions:** Double-click to enter, breadcrumb path to ancestors, back navigation and camera restoration. Design deliberate entry/exit thresholds to avoid accidentally changing canvases during ordinary zoom.

### 2.3 Content creation and customization

- Add canvas, text anywhere, image, freehand drawing, straight lines and curved lines.
- Allow flexible visual connections, placement and sizing.
- Set the canvas background color and independently choose plain, grid, dotted or wallpaper backgrounds.
- Allume-inspired minimalist visual design: dark or light space, subtle controls, floating compact toolbar and minimal distractions.
- Formatting and secondary controls should be contextual rather than always visible.

### 2.4 Automatic knowledge index

Every canvas has a current-canvas index listing its immediate contents: sub-canvases, text, images, drawings and lines/connections. The dashboard has an entire-workspace index spanning every descendant, no matter how deeply nested.

**Suggested interaction details:**

- Group by element type and display counts.
- Derive a text entry label from its heading or first words; image labels from filename or optional caption.
- Clicking an entry takes the user to the owning canvas, pans/zooms to the element and highlights it.
- Show the canvas path for globally indexed elements; allow search/filter by content and type.
- Index updates automatically on creation, modification, movement or deletion; no mandatory tagging or manual appendix maintenance.

### 2.5 Canvas visit tracking and rediscovery

Record how often each canvas is opened. Use saved activity data to expose least visited, highly visited and potentially forgotten canvases.

**Suggested metadata:** Canvas ID, created time, last modified time, last visited time, lifetime visit count, recent visit count and optional active time. A visit should represent an intentional entry, not rendering a preview/minimap; accidental brief transitions may be excluded. Exact visit definition and forgotten threshold need validation.

Distinguish low frequency from low value: activity metrics are discovery signals, not a ranking of knowledge importance. Include recently visited, never/rarely visited and long-unvisited canvases as optional filters.

## 3. Experience and interface

### 3.1 Main dashboard

The dashboard is an entrance to the workspace, not an alternative way to lay out note content. Proposed sections:

- Open the root canvas / existing canvases.
- Entire-workspace recursive index with full content search.
- Recently visited, most visited, least visited and forgotten canvases.
- Optional canvas/element counts and recent activity.

### 3.2 Canvas page

The user-provided Allume screenshot is the visual reference: a mostly borderless dark workspace, free-positioned text and drawings, nested board previews and a floating bottom toolbar. The desired product adds effectively infinite canvas dimensions, a minimap and automatic index.

```text
 Workspace / Engineering / Generative AI             Search | Index
 +---------------------------------------------------------------+
 |                 Infinite canvas                | Local index |
 |  [RAG Architecture]      A thought...          | > Canvases  |
 |  [child preview   ]      free text             | > Text      |
 |             \                                   | > Images    |
 |              -> [Agentic Systems]              | > Drawings  |
 |                 [child preview  ]              |             |
 |       freehand drawing                         |  [Minimap]  |
 |       [Select | Canvas | Text | Draw | Image | Line]           |
 +---------------------------------------------------------------+
```

Illustrative wireframe only. Index and minimap may collapse; preserve the user's layout.

Example nesting: Workspace → Engineering → Generative AI → RAG → Retrieval. Each level is a complete canvas. Entering or exiting changes the active canvas, not the structure of its elements.

## 4. Explicit exclusions and product boundaries

- No semantic zooming (content must not morph into summaries or different representations as the camera zooms).
- No alternate outline, graph or gallery views of the note content. The canvas remains as the user placed it; the dashboard and index are navigation/discovery utilities, not replacement layouts.
- No automatic rearrangement or forced spatial organization.
- Avoid Notion-like databases, task management, calendars, complex templates and plugin overload.
- AI is not a prerequisite for indexing, navigation or visit tracking.

## 5. Market landscape and positioning

Prior conversation identified these products as research leads, not a verified feature-by-feature competitive audit:

| Product | Relevance |
| --- | --- |
| [Allume (formerly Muse)](https://allume.com/) | Closest visual and interaction reference; nested boards and freeform content. |
| [DeepNotes](https://deepnotes.app/) | Infinite canvas and nested notes; important direct comparison. |
| [Heptabase](https://heptabase.com/) | Visual learning and research, interconnected notes and boards. |
| [Milanote](https://milanote.com/) | Creative freeform boards and nested boards. |
| [Scrintal](https://scrintal.com/) | Spatial notes and knowledge connections. |
| [Noteey](https://www.noteey.com/) | Visual note-taking and multimedia knowledge management. |
| [Obsidian Canvas](https://obsidian.md/canvas) | Canvas-based arrangements alongside Markdown notes. |
| [Excalidraw](https://excalidraw.com/) | Benchmark for infinite-canvas drawing freedom. |

**Potential differentiation:** Allume-like simplicity and recursive boards + Excalidraw-like infinite space + automatic local/global indexing + usage-based rediscovery.

Infinite canvas and recursive boards already exist; the opportunity lies in their combination with reliable discoverability, intuitive navigation and minimalism. Market uniqueness and willingness to pay remain unvalidated. Test competing products with actual nested knowledge before building.

## 6. Suggested engineering direction

**Not yet approved.** Local-first desktop application, offline-capable and without mandatory account or server. Candidate stack:

| Layer | Candidate |
| --- | --- |
| UI | React + TypeScript |
| Canvas | Excalidraw or tldraw SDK (evaluate licensing and custom shape/nesting support first) |
| Text editor | TipTap or equivalent |
| State | Zustand |
| Desktop shell | Tauri |
| Storage | SQLite + local asset files |
| Search | SQLite FTS5 |
| Child previews | Cached thumbnails, invalidated on child updates |
| Optional future backend | FastAPI |
| Optional future sync | CRDT/Yjs or alternative |

### Suggested domain model

- **Workspace:** Root canvas and settings.
- **Canvas:** Stable ID, parent ID, title, theme, timestamps and camera state.
- **Element:** Stable ID, canvas ID, type, position, dimensions, rotation, styling and type-specific payload; child-canvas elements reference their target canvas.
- **Asset:** Local storage reference, metadata and file identity.
- **Visit event:** Canvas ID and entry time, with optional session duration.
- **Search index:** Searchable text/labels, element IDs and owning canvas IDs.

Use stable IDs and preserve integrity across moving and deleting canvases; guard against recursive cycles. Keep the index incrementally updated. The data model should not depend on a particular canvas library's internal format if avoidable.

### Main engineering risks

- Smooth pan/zoom and viewport culling with many objects or distant coordinates.
- Nested preview rendering, cache invalidation and smooth camera transitions.
- Rich-text editing and keyboard/gesture conflicts within a movable canvas.
- Reliable local persistence, undo/redo, crash recovery and backups.
- Deep indexing, deletion/move handling, and meaningful visit deduplication.

## 7. Proposed delivery plan

These are development recommendations, not commitments.

### Prototype: validate the hardest interaction first

- [ ] Compare Allume, DeepNotes and Heptabase through a practical 30–50 note nested-workspace exercise.
- [ ] Evaluate canvas SDKs, licenses and custom child-canvas rendering.
- [ ] Implement infinite pan/zoom and place/edit text, image and drawing.
- [ ] Implement one nested canvas preview with zoom entry and parent exit.
- [ ] Verify viewport/camera restoration and basic local persistence.

### MVP: complete the core loop

- [ ] Unlimited recursive canvases with preview caching.
- [ ] Straight/curved lines, freehand drawing and canvas themes.
- [ ] Minimap and navigation path.
- [ ] Automatic current-canvas index, element focus and global recursive index/search.
- [ ] Canvas visit events and dashboard rediscovery.
- [ ] Autosave, undo/redo, export/backup and crash recovery (recommended reliability requirements).
- [ ] Use the app as a primary note-taking tool and observe friction over repeated sessions.

Future options only if genuinely needed: cloud sync, cross-device/mobile support, collaboration, richer attachments, cross-canvas references and optional intelligence. None are required for the initial vision.

## 8. Open decisions and acceptance criteria

### Open decisions

- Final product name.
- Target OS/platforms.
- Canvas engine and license.
- Data/export format.
- How zoom entry/exit thresholds work.
- When a visit counts.
- Forgotten-note time window.
- Whether attachments and reusable references belong in the MVP.

### Core acceptance criteria

- [ ] Create and reopen a deeply nested canvas without a product-imposed depth cap.
- [ ] Place and edit notes anywhere, pan freely and preserve all user positions on reload.
- [ ] Enter a child via zoom and exit to the correct parent without losing camera context.
- [ ] Navigate to an offscreen element using the minimap or local index.
- [ ] Find a deeply nested text or image entry from the workspace index and reach its exact position.
- [ ] Verify preview rendering does not increase visits, while intentional opening does.
- [ ] Confirm most/least/long-unvisited listings reflect stored visit history.
- [ ] Keep the experience minimal and avoid alternate layouts or content transformations.

## 9. Product principles and success measures

The application should grow in knowledge, not feature complexity. Every saved item should remain discoverable, with no forced manual organization.

Potential validation metrics: time to capture a note, time to find a known deep note, number of navigation actions, accidental canvas transitions, large-workspace responsiveness and repeat usage. Compare against the user's normal Notion/Allume workflow; no targets or measured results exist yet.

**Vision:** A personal infinite space where knowledge can be written, drawn, organized and nested however the user thinks — and where nothing has to be forgotten simply because it was stored deep inside a page.

---

**Source and export note:** This standalone Markdown file preserves the product concept from the linked Notion page. Notion-specific formatting has been converted to standard Markdown. The original Allume screenshot and earlier interactive mockups are described rather than embedded; the wireframe is illustrative. No additional market research or engineering validation was performed for this export.
