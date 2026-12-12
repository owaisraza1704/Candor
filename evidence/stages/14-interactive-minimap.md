# 14 · Navigate with the interactive minimap

| Field | Observed |
| --- | --- |
| Date | 2026-12-12, Asia/Kolkata |
| Commit | `a1697e5c2e1f19931dfdbcc19f15773cbf5a8687` |
| Model and effort | `gpt-6.2-sol` / `high` |
| Sandbox | `danger-full-access` |
| Thread ID | `01a22892-f24f-7830-a5af-f2d3e25cda9a`, turn `01a26985-8d58-7c01-a913-3312bc37e7c3` |

Added `src/Minimap.tsx` and `src/minimap.css`. Wired the drawer into `src/App.tsx`, added the viewport and bounds calculation to `src/model.ts`, and removed the old minimap rules from `src/styles.css`. Updated `doc/Candor Functional Requirements.md`, `doc/technical-plan.md`, `CODEX_EVIDENCE.md`, and `EVIDENCE_PACK.md`.

The right-edge arrow opens a drawer that displays all elements on the active canvas and the actual camera viewport. Click, tap, and drag reposition the camera at its current zoom. The map also supports arrow keys when focused.

The worktree `npm run build && git diff --check` command exited `0` and printed `✓ built in 1.11s`. Playwright exercised an isolated local dev server on port `5184` with fixture elements in opposite offscreen corners. Both clicks centered the intended element. Checks also covered viewport math after zoom and resize, dragging, keyboard and touch input, toggling, and active canvas isolation. Minimap navigation added no strokes while the drawing tool was selected. The session record identified as S4 contains this turn. [Session metadata](../logs/session-metadata.md)
