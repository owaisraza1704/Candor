# 17 · Add text box titles and fix index overflow

| Field | Observed |
| --- | --- |
| Date | 2026-12-12, Asia/Kolkata |
| Commit | `a1697e5c2e1f19931dfdbcc19f15773cbf5a8687` |
| Model and effort | `gpt-6.2-sol` / `high` |
| Sandbox | `danger-full-access` |
| Thread ID | `01a22892-f24f-7830-a5af-f2d3e25cda9a`, turn `01a2699e-16f9-7342-bcf1-05fc03ffa3d1` |

Updated `src/App.tsx`, `src/model.ts`, `src/library.ts`, `src/Dashboard.tsx`, `src/styles.css`, and `src/canvas-drawers.css`. Text boxes use the existing title and text properties for a title and multiline body. The index uses the title and clips long labels. The dashboard search matches both fields and displays the title. Updated the functional requirements, technical plan, and evidence documents.

`npm run build && git diff --check` exited `0` and printed `✓ built in 900ms`. In the Playwright fixture, the drawer's client width went from `259` to `16879` CSS px when a long note was typed before the fix. After the fix, both the client width and scroll width stayed at `259` CSS px while long titles and bodies were entered. The checks also confirmed nested preview and dashboard title clipping, title and body persistence, body scrolling without zoom, preservation of older body-only notes, and focus on the title when creating a text box. The turn is in the S4 session record. [Session metadata](../logs/session-metadata.md)
