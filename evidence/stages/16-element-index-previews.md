# 16 · Preview sub-canvas contents in the Element index

| Field | Observed |
| --- | --- |
| Date | 2026-12-12, Asia/Kolkata |
| Commit | `a1697e5c2e1f19931dfdbcc19f15773cbf5a8687` |
| Model and effort | `gpt-6.2-sol` / `high` |
| Sandbox | `danger-full-access` |
| Thread ID | `01a22892-f24f-7830-a5af-f2d3e25cda9a`, turn `01a26997-6679-7df0-a94d-892a42c583b7` |

Updated `src/App.tsx` and `src/canvas-drawers.css` to add one level of preview to direct sub-canvas entries. The preview lists immediate elements and their types. Generated drawing, line, and arrow labels in the index while preserving stored titles. Updated `doc/Candor Functional Requirements.md`, `doc/technical-plan.md`, `CODEX_EVIDENCE.md`, and `EVIDENCE_PACK.md`.

`npm run build && git diff --check` exited `0` and printed `✓ built in 942ms`. Playwright verified that the disclosure opens by keyboard without moving the canvas, stops at one level, can show multiple expanded branches, and displays an empty sub-canvas. It observed numbered drawings in the parent and child, preserved a supplied title, and verified that labels were absent from the saved unnamed drawings. Top-level focus and the drawer checks passed again. The turn is in the S4 session record. [Session metadata](../logs/session-metadata.md)
