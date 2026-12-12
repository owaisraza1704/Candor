# 09 · Rename a workspace

| Field | Observed |
| --- | --- |
| Commit | `3d5f3f2d7d3b3b3d290367d33268b71b77b61ea8` |
| Model and effort | `gpt-6.2-sol` / `high` |
| Sandbox | `danger-full-access` |
| Thread ID | `01a22892-f24f-7830-a5af-f2d3e25cda9a` |

Modified `src/Dashboard.tsx`, `src/dashboard.css`, `src/storage.ts`, `doc/Candor Functional Requirements.md`, and `CODEX_EVIDENCE.md`. Added the rename dialog and root-title update. Later autosaves from an already open editor preserve the stored title while saving its canvas edits.

**Evidence:** [S4](../logs/session-metadata.md), turn `01a23d2e-90b7-71a3-8125-078ad09e4d1c`. `npm run build && git diff --check` exited `0` and printed `✓ built in 945ms`. Playwright reported `blankRejected:true`, `escapeCancels:true`, and `staleEditorEditPreserved:true`. The later [independent review report](../logs/workspace-changes-review-report.md) distinguishes persisted title preservation from the open editor's stale display and export.
