# Repository Guidelines

## Project Structure

Candor is a React and TypeScript web application built with Vite. The `src/` directory contains the application: `App.tsx` implements the current canvas interface and interactions, `model.ts` defines workspace types and coordinate helpers, and `storage.ts` handles IndexedDB persistence through Dexie. `main.tsx` starts React, and `styles.css` contains the interface styles. The root `index.html` is the Vite entry point. Product requirements and the technical plan are in `doc/`.

There is currently no dedicated tests or static assets directory. `node_modules/` and the generated `dist/` output are ignored by Git.

## Development and Build Commands

- `npm ci` installs dependencies from the committed lockfile.
- `npm run dev` starts the Vite development server and prints its local address.
- `npm run build` runs the TypeScript project build and creates the production bundle in `dist/`.
- `npm run preview` serves the production bundle locally after a build.

There is currently no test, lint, or formatting script. Run the build and manually exercise affected browser interactions when making changes.

## Coding Style and Architecture

Use two-space indentation in TypeScript and TSX. Follow the existing single-quote and no-semicolon conventions, and use descriptive camelCase names for functions and variables and PascalCase for React components and types. TypeScript strict checking and unused-variable checks are enabled. No formatter or linter is configured.

Prefer straightforward control flow and small, cohesive changes. Keep coordinate and domain logic in `model.ts` and persistence concerns in `storage.ts` when applicable. Preserve independent canvas coordinates, user-defined placement, and locally stored workspace data. Avoid introducing abstractions or refactoring unrelated code without a concrete need.

## Testing Guidelines

No testing framework or coverage threshold is currently configured. For canvas changes, check the relevant interaction in a browser, including pan and zoom, child navigation, or persistence across reloads as appropriate. When adding tests, use descriptive behavior-based names and document the command needed to run them.

## Commits and Pull Requests

Existing commits use short, imperative messages with prefixes such as `feat:`, `docs:`, and `chore:`. Keep commits focused on a coherent change. Pull requests should describe the user-visible behavior and verification performed, link a relevant issue when available, and include screenshots or a short recording for visual or interaction changes.

## Build with Codex Contest

Candor is being built individually as a new project for the GeeksforGeeks × OpenAI contest. Keep the work within the one-month challenge window established by the workshop. Do not include confidential employer code, customer data, credentials, or other private material. The GitHub repository must be public and include the source, commit history, this `AGENTS.md`, and tests.

Take the project through all eight contest stages: Understand, Plan, Build, Test, Review, Document, Ship, and Automate. Keep `CODEX_EVIDENCE.md` current throughout development. Record the prompts and project instructions given to Codex, its tasks and significant actions, files created or changed, debugging steps, models and reasoning effort used, human decisions, and verification outcomes. Link supporting sessions, commits, test results, and other artifacts when available. Do not guess missing historical details.

Use [EVIDENCE_PACK.md](EVIDENCE_PACK.md) as the audit index. Keep verified milestone records in `evidence/stages/` and independent review reports and command results in `evidence/logs/`. Record the exact source revision or working tree scope, associate agent settings with the specific turn that produced the evidence, and mark gaps as `not verified`. Keep raw session transcripts under the ignored `evidence/logs/raw/` directory or outside the repository.

Prioritize the product and its core user workflows first. Complete the live release or runnable release and its setup instructions when the project is ready to ship, near the end of the work. A live project URL or runnable release with clear setup instructions is required for submission. Pull requests with `@codex` review, scheduled tasks, skills, and GitHub Actions are optional additions where they support the project.
