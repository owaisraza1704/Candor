# 03 · Fix child entry and wheel zoom

| Field | Observed |
| --- | --- |
| Commit | `6a06dabe2ea087ae94bb07e48903ac5f80747ea8`, which includes the fix in the original prototype commit |
| Model and effort | `gpt-6.1-terra` / `medium` |
| Sandbox | `danger-full-access` |
| Thread ID | `01a218c2-f39a-7350-8f88-d5274a02a095` |

The user reported that child canvases did not open and wheel zoom affected the page. The change to [`src/App.tsx`](../../src/App.tsx) kept double-click entry on the child card, adjusted when the child receives pointer capture, and used a non-passive wheel listener with event cancellation.

**Evidence:** [S1](../logs/session-metadata.md), turn `01a2288e-6270-75b0-8167-d8c08145a8e8`. The `npm run build` output ends with `✓ built in 977ms`. Browser actions created a child, entered it by double-click, and scrolled inside the canvas. Full zoom-to-enter/exit coverage is not verified. This was a user-reported bug fix, with no independent severity rating or regression test artifact recorded.
