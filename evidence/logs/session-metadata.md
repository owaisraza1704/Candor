# Local Codex evidence sources

This is a curated locator for the host-side JSONL records used in the pack. Raw transcripts stay outside the repository. Session IDs below came from `session_meta.payload.id`, while model, effort, and sandbox came from the applicable `turn_context.payload`. A turn ID identifies an event within a session. These IDs do not imply a publicly shared transcript.

| Source | Session ID | Observed origin / version | JSONL basename and locator |
| --- | --- | --- | --- |
| S1 | `01a218c2-f39a-7350-8f88-d5274a02a095` | Codex Desktop / `0.171.0-alpha.13.2` | `rollout-2026-11-26T22-19-20-01a218c2-f39a-7350-8f88-d5274a02a095.jsonl`. Lines 10–295 cover requirements and the implementation prompt. Lines 321–342 capture core patches. Lines 572–618 capture the navigation report, fix, build and browser checks. Lines 629–760 capture commit and repository guidance turns. |
| S2 | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | Codex Desktop / `0.171.0-alpha.13.2` | `rollout-2026-11-30T00-00-48-01a22892-f24f-7830-a5af-f2d3e25cda9a.jsonl`. Lines 122–168 capture the evidence draft turn. Lines 311–362 capture the contest requirements and commit. |
| S3 | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | Codex Desktop / `0.171.0-alpha.13.2` | `rollout-2026-12-01T23-52-38-01a22892-f24f-7830-a5af-f2d3e25cda9a_01a232d8-30e2-7643-b0f0-0364a088fbc5.jsonl`. Lines 134–278 capture the landing implementation. Later turns cover its visual and navigation changes. The continued session ID comes from metadata rather than the suffix. |
| S4 | `01a22892-f24f-7830-a5af-f2d3e25cda9a` | Codex Desktop / `0.171.0-alpha.13.2` | `rollout-2026-12-02T02-00-42-01a22892-f24f-7830-a5af-f2d3e25cda9a_01a2334d-6fac-7bd2-8208-28a2ba1c7833.jsonl`. Lines 13–506 cover the dashboard and activity correction, 507–718 typography and commits, 719–851 the browse tree, 852–1024 rename, and line 1025 the audit turn context. |

The independent review uses separate [CLI event evidence](workspace-changes-review-report.md). The Git file lists and commit IDs were read from the repository, then matched to a logged commit or a feature turn only where the output supports the relationship.

S4 line 2212 contains the `turn_context` for [canvas tools and appearance](../stages/19-canvas-tools-and-appearance.md).

S4 line 2533 contains the `turn_context` for [toolbar options and eraser feedback](../stages/20-toolbar-options-and-eraser.md).

S4 line 2655 contains the `turn_context` for [selected element deletion](../stages/21-delete-selected-element.md).

S4 line 2714 contains the `turn_context` for the [landing page and dashboard redesign](../stages/22-landing-and-dashboard-redesign.md).

S4 line 3036 contains the `turn_context` for the [canvas editor design](../stages/23-canvas-editor-design.md).
