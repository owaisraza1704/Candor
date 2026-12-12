# Verification log · 2026-12-08

**Scope.** The inspected working tree was based on `0837d67ed5d85a4f5b9d4dc1c8b607fcbf9aff85`. Checks ran in the isolated clone at snapshot `4fb0b25dc4f7f6f04e49d6a7ee0c783c0bd385be`, which contains the pending code and requirements diff described in the [review report](workspace-changes-review-report.md). The audit changes after snapshot capture are documentation and ignore rules. Node printed `v24.10.0`, npm printed `11.6.0`, and the CLI printed `codex-cli 0.170.0`.

## Type-check and production build

```text
$ npm ci --no-audit --no-fund

added 123 packages in 1s
exit_code=0

$ ./node_modules/.bin/tsc --noEmit -p tsconfig.app.json
exit_code=0

$ npm run build

> candor@0.1.0 build
> tsc -b && vite build

vite v7.3.8 building client environment for production...
transforming...
✓ 1591 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.55 kB │ gzip:   0.36 kB
dist/assets/index-C12hn61X.css   26.62 kB │ gzip:   6.70 kB
dist/assets/index-CRbn1lC8.js   374.82 kB │ gzip: 118.61 kB
✓ built in 864ms
exit_code=0
```

The standalone TypeScript check produced no diagnostic output. It used `tsconfig.app.json` because the root config lists a project reference and no direct source files.

## Browser smoke and review reproduction

Started `npm run preview -- --host 127.0.0.1 --port 5184 --strictPort` in the build clone. Playwright CLI used the wrapper at `~/.codex/skills/playwright/scripts/playwright_cli.sh` with session `candor-audit-preview`. It ran `open http://127.0.0.1:5184/` and `run-code --filename /tmp/candor-audit-review.NduvXP/browser-smoke.js`. The combined command exited `0` and printed:

```json
{"landingToDashboard":true,"workspaceLinkPreserved":true,"nestedCanvasOpenedFromTree":true,"freshEditorTitle":"Audit renamed","alreadyOpenEditorHasStaleBreadcrumb":true,"oldTabExportedTitle":"Audit original","p2Reproduced":true}
```

The browser created a synthetic workspace and child canvas. It opened one editor tab, renamed the workspace from the dashboard, and checked that the root and child routes still worked. It downloaded JSON from the already open editor via the app's browser download fallback and read the root title. The fresh editor showed the renamed title after reload. The smoke exit code confirms reproduction as well as the navigation checks. It does not represent a clean pass for rename across already open tabs.

## Checks without a configured command

| Check | Status |
| --- | --- |
| Unit, integration and automated E2E suites | not verified. `package.json` defines `dev`, `build` and `preview`, and no test files or suite configs were found in the repository inventory. No suite counts are available. |
| Lint and formatting | not verified. No scripts or configuration for these checks were found. |
| Dependency or application security scan | not verified. No repository-defined security command was found. The Git check below is a targeted check for accidentally included credentials. |
| Hosted deployment or CI | not verified. No workflow or deployment configuration was found. |

## Repository checks

- `git diff --check` and `git diff --cached --check` both exited `0`.
- `git check-ignore -v -- evidence/logs/raw/audit.jsonl .env .env.local node_modules/` matched the intended ignore rules. The command used example paths to check the rules.
- A local Markdown and Git path check reported the following. It checked relative links in the audit pack and its two entry points, resolved local link targets, and used `git ls-files` and `git status --porcelain=v1 --untracked-files=all` to check the Git index and pending paths.

```text
Local links checked: 100
Curated evidence files in Git index: 17
Git path hygiene: pass
Credential pattern check git grep exit_code=1
```

The targeted credential check used `git grep -I -l -E` for private key headers and common OpenAI, GitHub, and AWS credential formats. Exit `1` means no match for those patterns. Coverage for other secret types and past commits is not verified.
