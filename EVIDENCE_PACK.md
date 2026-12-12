# Candor · Codex and agent evidence pack

| Header metadata | Verified value |
| --- | --- |
| Repository and remote | Candor · `https://github.com/owaisraza1704/Candor.git`, read from `git remote -v` |
| License | not verified. The checkout has no license file or `package.json` license field. |
| Agent and CLI versions | Historical session metadata records Codex Desktop `0.171.0-alpha.13.2`. The local `codex --version` command printed `codex-cli 0.170.0`. |
| Live URL | not verified. No deployment configuration or hosted URL was found in the inspected evidence. |
| Local run | `npm ci && npm run dev`, from the [locked project](package.json) and [repository guide](AGENTS.md). Use the URL Vite prints. |
| Audit scope | 2026-12-08, Asia/Kolkata. Project `HEAD` was `0837d67ed5d85a4f5b9d4dc1c8b607fcbf9aff85`, with canvas tree and rename changes in the working tree. The separate review and build used the exact scoped snapshot recorded below. |

The pack identifies what Git proves, what local session logs prove, and what was rerun for this audit. The [original development narrative](CODEX_EVIDENCE.md) remains available for context. The [session source index](evidence/logs/session-metadata.md) identifies the metadata records used for attribution.

## 1. Problem Worth Solving & Architecture

Candor was built for people who think by arranging related ideas spatially. Its [problem statement](doc/project-idea-requirement.md) describes how linear documents constrain placement, deep page hierarchies hide notes, and freeform boards still need a way to find material across boards.

- **Application.** A React and TypeScript web app built with Vite. [`src/main.tsx`](src/main.tsx) chooses the landing page, workspace dashboard, or workspace editor by URL. [`src/App.tsx`](src/App.tsx) renders and edits the canvas using positioned HTML and SVG. [`src/model.ts`](src/model.ts) defines canvas relationships and coordinates.
- **Persistence and navigation.** [`src/storage.ts`](src/storage.ts) stores canvases and elements in IndexedDB using Dexie. A workspace uses the ID of its root canvas. The [library index](src/library.ts) derives tree structure, searchable paths, and activity from saved records for the [dashboard](src/Dashboard.tsx).
- **Privacy and boundaries.** Workspace persistence and indexing run in the browser, and the inspected source contains no application API or account flow. [Import and export](src/App.tsx) use browser file handling. [Storage](src/storage.ts) checks tree and element references and regenerates identifiers for imported copies. This is not comprehensive validation of arbitrary imports. The stylesheet [loads Google Fonts](src/styles.css), so browser local storage should not be read as a claim of zero network requests. [`AGENTS.md`](AGENTS.md) excludes private code, data, and credentials from submission, and [`.gitignore`](.gitignore) excludes raw transcripts and environment files.

## 2. Lifecycle & Engineering Discipline

Rows are in milestone order. Full commit IDs and relevant turns are in the records. `Not verified` includes work with no project commit yet. Review snapshot commits are identified separately from project history.

| Stage | Scope | Model | Effort | Sandbox | Thread ID | Commit | Stage Record |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Understand / Plan | Product needs and implementation plan | `gpt-6.2-sol`, `gpt-6-luna` | `high`, `medium` | `danger-full-access` | `01a218c2-f39a-7350-8f88-d5274a02a095` | `6f55aa5` | [01 · Design and spec](evidence/stages/01-understand-and-plan.md) |
| Build | Vite shell, domain model, local storage and canvas editor | `gpt-6-luna` | `medium` | `danger-full-access` | `01a218c2-f39a-7350-8f88-d5274a02a095` | `4622acc`, `6a06dab` | [02 · Core implementation](evidence/stages/02-core-implementation.md) |
| Build / Test | Child canvas entry and wheel zoom bug fixes | `gpt-6.1-terra` | `medium` | `danger-full-access` | `01a218c2-f39a-7350-8f88-d5274a02a095` | `6a06dab` | [03 · Canvas bug fixes](evidence/stages/03-canvas-bug-fix.md) |
| Document | Planning docs, contributor rules, first evidence format | `gpt-6.1-terra`, `gpt-6-luna` | `medium`, `high` | `danger-full-access` | `01a218c2-f39a-7350-8f88-d5274a02a095`, `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `9d984b3`, `5ad1a51`, `1daacf1` | [04 · Repository rules](evidence/stages/04-repository-guardrails.md) |
| Build | Landing page, brand navigation, visual iterations | `gpt-6-luna`, `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `22ffbd1` | [05 · Landing UI](evidence/stages/05-landing-ui.md) |
| Build / Test | Workspace dashboard, global search, local storage, canvas activity | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `b127219` | [06 · Dashboard and index](evidence/stages/06-dashboard-and-index.md) |
| Build / Document | DM Sans UI, docs sync and source push | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `22ffbd1`, `b127219`, `0837d67` | [07 · Typography and docs](evidence/stages/07-ui-polish-and-docs-sync.md) |
| Build / Test | Expandable canvas tree and direct navigation | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `3d5f3f2` | [08 · Global index tree](evidence/stages/08-global-index-tree.md) |
| Build / Test | Workspace rename and persisted title protection | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `3d5f3f2` | [09 · Workspace rename](evidence/stages/09-workspace-rename.md) |
| Review | Independent CLI diff review of the pending tree and rename | not verified | not verified | `read-only` invocation | `01a256c9-8092-75b3-82ee-b6fd676e2180` | `0837d67` base | [10 · Independent review](evidence/stages/10-independent-review.md) |
| Test | Clean install, strict source type-check, production build, browser smoke. An automated suite is not verified. | `gpt-6.2-sol` | `high` | `danger-full-access`, isolated build clone | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `0837d67` base | [11 · Verification](evidence/stages/11-verification.md) |
| Document | Audit pack, metadata, review, and verification records | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | See stage record | [12 · Evidence docs](evidence/stages/12-evidence-docs.md) |
| Ship / Automate | Hosted deployment, published release, and CI status | not verified | not verified | not verified | not verified | not verified | [13 · Ship and automate](evidence/stages/13-ship-and-automate.md) |
| Build / Test | Right-edge minimap drawer, measured viewport outline, and map navigation | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `a1697e5` | [14 · Interactive minimap](evidence/stages/14-interactive-minimap.md) |
| Build / Test | Independent right-edge drawers and live element counts for the active canvas | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `a1697e5` | [15 · Element index drawer](evidence/stages/15-element-index-drawer.md) |
| Build / Test | One-level sub-canvas previews and numbered drawing labels | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `a1697e5` | [16 · Element index previews](evidence/stages/16-element-index-previews.md) |
| Build / Test | Separate text box titles and bodies, single-line index labels, and fixed drawer width | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `a1697e5` | [17 · Text box titles](evidence/stages/17-textbox-titles.md) |
| Build / Test | Shared navigation header, labeled routes, responsive canvas breadcrumbs, and dashboard backups | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `a1697e5` | [18 · Product navigation](evidence/stages/18-product-navigation.md) |
| Understand / Build / Test | Brush presets, plain text and styled text boxes, line and arrow tools, and canvas backgrounds | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `c38de12` | [19 · Canvas tools and appearance](evidence/stages/19-canvas-tools-and-appearance.md) |
| Build / Test | Custom canvas background picker, collapsible tool options, and eraser cursor | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `43072d8` | [20 · Toolbar options and eraser](evidence/stages/20-toolbar-options-and-eraser.md) |
| Build / Test | Labeled Delete button for selected elements with undo and persistence checks | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `7fa90d1` | [21 · Delete a selected element](evidence/stages/21-delete-selected-element.md) |
| Understand / Build / Test | Landing page and dashboard redesign with responsive navigation and live metrics | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `6ff3a26` | [22 · Landing and dashboard redesign](evidence/stages/22-landing-and-dashboard-redesign.md) |
| Build / Test | Apply the shared product design to the editor and label its side drawers | `gpt-6.2-sol` | `high` | `danger-full-access` | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | `0fb5fe9` | [23 · Canvas editor design](evidence/stages/23-canvas-editor-design.md) |

## 3. Agent Capability Use & Real Review Impact

[`AGENTS.md`](AGENTS.md) sets scope, local-development checks, and privacy rules. [Requirements](doc/Candor%20Functional%20Requirements.md) and [the technical plan](doc/technical-plan.md) provided implementation and review criteria. Earlier implementation turns used the sandbox modes recorded above. The independent review ran with a read-only CLI invocation against a separate clone. No OS-level read-only treatment of the historical specs was verified.

| Finding | What the review established | Fix and verification |
| --- | --- | --- |
| **[P2] Stale editor title after a dashboard rename** | `src/storage.ts:104–108` in the reviewed snapshot preserves the renamed title in storage. The already open editor retains its former title, and its editor export serialized that copy. | The production-preview smoke reproduced both symptoms and confirmed the title refreshed on reload. The [later dashboard export](src/WorkspaceFiles.tsx) reads the stored workspace. The cross-tab breadcrumb finding remains open and a targeted regression check on the later source is **not verified**. |

The [independent review report](evidence/logs/workspace-changes-review-report.md) records the exact base, review thread, and finding. It returned no [P1] findings. The [canvas navigation fixes](evidence/stages/03-canvas-bug-fix.md) are separately traceable to a user report and a commit. No evidence of an independent historical priority finding being fixed and regression-tested was verified.

## 4. Verified Results (Post-Final Edit)

The published product source at `a1697e5c2e1f19931dfdbcc19f15773cbf5a8687` passed the checks below on 2026-12-12.

| Check | Command | Observed result |
| --- | --- | --- |
| Type-check | `./node_modules/.bin/tsc --noEmit -p tsconfig.app.json` | Exit `0`. No diagnostic output. |
| Production build | `npm run build` | Exit `0`. `1598 modules transformed`. `✓ built in 928ms`. |
| Artifacts reported by Vite | `npm run build` | `dist/index.html` `0.55 kB` / gzip `0.36 kB`, `dist/assets/index-BEkLBW2b.css` `31.20 kB` / gzip `7.59 kB`, `dist/assets/index-zSXsYEbg.js` `378.91 kB` / gzip `120.47 kB`. |

Earlier clean-install and browser checks ran on the independently reviewed tree and rename snapshot. Its exact base, snapshot SHA, and diff digest are in the [review report](evidence/logs/workspace-changes-review-report.md).

| Check | Command | Observed result |
| --- | --- | --- |
| Clean dependency install | `npm ci --no-audit --no-fund` | Exit `0`. `added 123 packages in 1s`. |
| Type-check | `./node_modules/.bin/tsc --noEmit -p tsconfig.app.json` | Exit `0`. No diagnostic output. |
| Production build | `npm run build` | Exit `0`. `1591 modules transformed`. `✓ built in 864ms`. |
| Artifacts reported by Vite | `npm run build` | `dist/index.html` `0.55 kB` / gzip `0.36 kB`, `dist/assets/index-C12hn61X.css` `26.62 kB` / gzip `6.70 kB`, `dist/assets/index-CRbn1lC8.js` `374.82 kB` / gzip `118.61 kB`. |
| Browser smoke | Playwright CLI against `npm run preview -- --host 127.0.0.1 --port 5184 --strictPort` | Combined browser command exit `0`. Landing to dashboard, stable rename link, and direct child navigation were observed. Stale editor rename and export were reproduced. |
| Unit, integration, automated E2E suites, and lint | No configured commands found. | not verified. No pass or fail counts available. |

See the [verification log](evidence/logs/verification-2026-12-08.md) for the literal terminal output, browser result, and repository hygiene checks.

The later build and targeted browser checks on 2026-12-12 are in the [interactive minimap stage](evidence/stages/14-interactive-minimap.md), [Element index drawer stage](evidence/stages/15-element-index-drawer.md), [Element index previews stage](evidence/stages/16-element-index-previews.md), [text box titles stage](evidence/stages/17-textbox-titles.md), and [product navigation stage](evidence/stages/18-product-navigation.md).

The [canvas tools stage](evidence/stages/19-canvas-tools-and-appearance.md) records the build and browser verification after adding brush, typography, connector, and canvas background controls.

The [toolbar options stage](evidence/stages/20-toolbar-options-and-eraser.md) records the build and browser checks for the custom background picker, option toggling, and eraser feedback.

The [selected element deletion stage](evidence/stages/21-delete-selected-element.md) records build, browser, and persistence checks for the Delete button.

The [landing page and dashboard stage](evidence/stages/22-landing-and-dashboard-redesign.md) records the build and browser checks for the redesigned pages and the dashboard workflows exercised afterward.

The [canvas editor design stage](evidence/stages/23-canvas-editor-design.md) records the build, bundle sizes, type-check, and browser checks for the shared editor design.
