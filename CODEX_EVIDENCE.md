# Candor — Codex Evidence Pack

This pack records the development workflow for Candor, including the instructions given to Codex, the work Codex performed, the models and reasoning effort used, and how each result was checked. It is a running record. Add an entry after each meaningful Codex task and link to supporting evidence.

## Project

Candor began with the founder's frustration with page-first note taking in Notion and Obsidian. The founder wanted to arrange notes freely on canvases and shape the workspace around their own way of thinking. Existing products did not match the desired interactions and feature set, so they started building Candor.

| Project detail | Record |
| --- | --- |
| Contest | GeeksforGeeks × OpenAI Build with Codex |
| One-month challenge window | Confirm dates from workshop invitation |
| First project commit | [`6f55aa5`](https://github.com/owaisraza1704/Candor/commit/6f55aa57b11ec9fe13b0c76912d82281392190d0) |
| Current baseline when this pack was prepared | [`5ad1a51`](https://github.com/owaisraza1704/Candor/commit/5ad1a51300bc0637d0c87fe46d13c7828228a1df) |
| Live demo or runnable release | Pending |

The initial repository history records the requirements and technical plan in `6f55aa5`, app scaffolding in `4622acc`, and a canvas prototype in `6a06dab`. These commits establish project history, but they do not by themselves establish which model, prompts, or Codex actions produced the work. Record those from session history where recoverable. Mark unrecoverable details as unknown.

## How to maintain this pack

1. Start or continue a Codex session for one coherent task. Give Codex the relevant project instructions and state the expected behavior.
2. Before or during the task, record the model name and reasoning effort shown in the Codex session. Also note any tools or capabilities used, such as code search, terminal commands, browser interaction, or image input.
3. After the task, record the prompt and instructions accurately, summarize Codex's approach in order, list every file it created or changed, and note any errors, debugging steps, and retries.
4. Record what you reviewed or decided, then state how you verified the outcome and the actual result. Link the commit, session transcript or snapshot, screenshots, test output, and demo where available.
5. Keep original evidence together in a folder such as `evidence/`. Give files clear names that match the task IDs below. Link them from the relevant entry. Keep this Markdown file as the readable index and summary.
6. Before submission, check that repository links and evidence links open for judges, and replace pending fields with the actual workshop date, contest baseline, and runnable release.

In the Codex desktop app, use the session menu to copy the conversation as Markdown if available. In Codex CLI, `/export session.md` saves the conversation as Markdown. A shared thread snapshot can support an entry, but it does not contain tool calls or terminal output, so retain the relevant diff, test output, and screenshots separately. Confirm which session sharing options are available in your Codex version.

Do not reconstruct exact prompts, model settings, or results from memory as if they were captured contemporaneously. If earlier session history is available, review it and label the entry as reconstructed. If a detail cannot be recovered, write `Unknown`.

## Development timeline

Track all eight required contest stages. Add task entries below as work progresses.

| Stage | Candor focus | Evidence to retain |
| --- | --- | --- |
| Understand | Learn where page-first note taking fails for the intended user and define the workflow Candor should improve. | Original problem statement, Codex exploration prompt, findings, product decision. |
| Plan | Turn the chosen workflow into behavior and acceptance criteria. | Planning prompt, plan, constraints, human decisions. |
| Build | Implement the smallest complete user-facing slice. | Build prompt, code diff, files changed, commit. |
| Test | Check expected behavior and regressions for the workflow. | Test prompts, test files, commands, results, failures and fixes. |
| Review | Review the implementation for correctness, maintainability, and fit to requirements. | Review prompt, findings, decisions, and follow-up changes. |
| Document | Explain the project, setup, use, and Codex development record. | Documentation prompts, changed files, and links checked. |
| Ship | Prepare a live URL or runnable release with clear setup instructions. Do this when the project is ready near the end of the work. | Release steps, deployment or runnable link, setup instructions, demo recording. |
| Automate | Add useful automation such as GitHub Actions, a skill, scheduled task, or `@codex` review when it supports the project. | Automation prompt, workflow or skill files, run link, outcome. |

## Task evidence log

Create one complete entry per meaningful task and cover all eight required stages. Preserve the actual prompt and project instructions, or link to the saved session transcript containing them. If multiple Codex sessions or models contributed, make a separate entry for each session or clearly distinguish their contributions.

### [Task ID] [Lifecycle stage] — [Short task title]

- **Date and timezone** — [When the Codex work happened]
- **Goal and user problem** — [Why this task mattered to Candor]
- **Codex surface and capabilities** — [Desktop app or CLI, plus tools used such as terminal, browser, repository search, or image input]
- **Model** — [Exact model name, or Unknown]
- **Reasoning effort** — [Exact setting, or Unknown]
- **Initial prompt** — [Verbatim prompt or link to the full transcript]
- **Project instructions provided** — [AGENTS.md or other instructions in force, with link or excerpt]
- **Codex approach and actions** — [Ordered summary of investigation, edits, commands, tools, and decisions Codex proposed]
- **Files created or modified** — [Paths and short descriptions, with diff or commit links]
- **Debugging and problem solving** — [Observed issue, attempted fixes, errors, and resolution. Write None if there were none]
- **Human review and decisions** — [What the developer accepted, changed, or rejected]
- **Verification performed** — [Exact test/build/browser steps and observed result. Separate passed, failed, and not run]
- **Outcome** — [What works now and any known limitation]
- **Evidence links** — [Session transcript or snapshot, diff or commit, test output, screenshots or video]

## Reconstructed project history

Use this section only for earlier work whose original Codex sessions can be recovered. The Git history currently shows project milestones, but it does not reveal the prompts, model, reasoning effort, or whether Codex performed each action. Do not infer those details from commit messages.

| Commit | Recorded change | Prompt, model, actions, and verification |
| --- | --- | --- |
| [`6f55aa5`](https://github.com/owaisraza1704/Candor/commit/6f55aa57b11ec9fe13b0c76912d82281392190d0) | Product requirements and technical plan | Unknown until original session evidence is reviewed |
| [`4622acc`](https://github.com/owaisraza1704/Candor/commit/4622acc63f75dfe21b2149399ca2a3f1ecff3e86) | Initialize web app and local data model | Unknown until original session evidence is reviewed |
| [`6a06dab`](https://github.com/owaisraza1704/Candor/commit/6a06dabe2ea087ae94bb07e48903ac5f80747ea8) | Add spatial canvas prototype | Unknown until original session evidence is reviewed |
| [`9d984b3`](https://github.com/owaisraza1704/Candor/commit/9d984b31f193d02f6633eaa5ded573545f3a38d1) | Move product planning documents into `doc/` | Unknown until original session evidence is reviewed |
| [`5ad1a51`](https://github.com/owaisraza1704/Candor/commit/5ad1a51300bc0637d0c87fe46d13c7828228a1df) | Add repository contributor guidelines | Unknown until original session evidence is reviewed |
