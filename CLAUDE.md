# CLAUDE.md

Learning project: mastering CI/CD with **Jenkins** using a small React app as the build target.
The user is an experienced front-end engineer and new to Jenkins. The pipeline is the focus, not the app.

## How we work

- Follow [PLAN.md](PLAN.md). Implement **one task at a time**, explain what changed and **why** (with real-world context), then stop and wait for the user's review. Never batch tasks.
- When the user says to move to the next task (e.g. "start task X.Y"), the previous task counts as completed and reviewed: mark it done in PLAN.md **before** starting the new one, by ticking the box and striking through the title line **and every sub-bullet**, e.g. `- [x] ~~**0.1 CI/CD mental model** (explanation only, no code)~~` followed by `  - ~~Concepts: ...~~`.
- Keep front-end changes minimal. Only add app features a CI/CD lesson needs.
- PDF concept guides: use the `learning-guide-pdf` skill (`.claude/skills/learning-guide-pdf/`).

## App

- Vite + React + TypeScript, Node 22 (`.nvmrc`), oxlint, Prettier (pinned exact version), localStorage persistence.
- Todo logic lives in a pure reducer: `src/todos/todosReducer.ts`. State + persistence: `src/todos/useTodos.ts`.
- Tests: Vitest + React Testing Library + jsdom, configured in `vite.config.ts` (`test` block), setup in `src/test/setup.ts`. Tests sit next to the code (`*.test.ts(x)`). jsdom stays on v29 while local Node is below 22.22.2 (v30+ requires it).
- Scripts: `npm run dev | lint | typecheck | format | format:check | test | test:ci | test:e2e | test:watch | build | preview`. `test:ci` = `vitest run --mode ci`: mode `ci` adds the JUnit reporter (`reports/junit.xml`, gitignored) and V8 coverage (`@vitest/coverage-v8`, pinned to the exact Vitest version; Cobertura XML in `reports/coverage/`, also when a test fails: `reportOnFailure: true`) in `vite.config.ts`.
- On Windows, run Vitest from a path with an uppercase drive letter (`C:\...`); from `c:\...` every test file fails with "Vitest failed to find the current suite". Pipelines use `npm ci`, never `npm install`.
- Quality checks must exit non-zero on any problem (`lint` uses `--deny-warnings`). Run `npm run format` after editing files, or `format:check` fails.

## Decisions

- GitHub repo is **public** since task 2.4 (GitHub Free enforces rulesets only on public repos). Git history was scanned for secrets first; secrets stay out of Git (`.env` gitignored, PDFs use `<User>`).
- Jenkins runs in Docker on Windows (Docker Desktop, Linux engine): `docker-compose.yml` (project `jenkins`) + `jenkins/Dockerfile` (pinned `jenkins/jenkins:2.580.3-lts-jdk21` + Docker CLI). UI at http://localhost:8080 (bound to 127.0.0.1). State in the named volume `jenkins_jenkins_home`; the Docker socket is mounted, and `group_add: ['0']` gives the `jenkins` user socket access.
- Pipeline builds run in a Docker agent pinned to `node:22.23.5-alpine3.24` (Docker Pipeline plugin); Node is never installed on Jenkins. The image has no `git`.
- Push trigger: GitHub webhook → smee.io channel → `smee` container (`smee/Dockerfile`, pinned `smee-client@5.0.0`, outbound only) → `http://jenkins:8080/github-webhook/`. The channel URL is in the gitignored `.env` (`SMEE_URL`, template `.env.example`).
- Jenkins job: Multibranch Pipeline `task-tracker-multibranch` with a GitHub branch source (GitHub Branch Source plugin, credential `github-app`: a GitHub App with Commit statuses write, Contents/Pull requests read, its own webhook off). Discovers branches (excluding those filed as PRs) and PRs from origin as merge builds; fork PRs are not built. Results go back as the `continuous-integration/jenkins/pr-merge` status. The repo webhook sends Pushes + Pull requests. The `github-pat` credential is now only used by the old job. The branch source gets the webhook, so the Jenkinsfile has no `triggers` block. The old single-branch job `task-tracker` is disabled, not deleted.
- `main` is protected by the ruleset `protect-main`: PR required (0 approvals), required check `continuous-integration/jenkins/pr-merge` from the App, no force pushes or deletion. Repository admin can bypass, so docs commits can still be pushed straight to `main`.
- Nightly build: the Jenkinsfile's only trigger is `cron(env.BRANCH_NAME == 'main' ? 'H 2 * * *' : '')` (Jenkins' clock is UTC). Stage `Nightly checks` (`npm audit --audit-level=high`, then E2E) runs only when `triggeredBy 'TimerTrigger'` or a user's Build Now; Deploy is skipped on timer builds.
- Test reports: the Test stage runs `npm run test:ci` and `post { always { junit 'reports/junit.xml' } }` (JUnit plugin). Test classes are named `src.<folder>.<file>` so Jenkins groups them by folder. A failing test fails the build (red), not UNSTABLE (yellow), so it never reaches Deploy.
- Coverage gate: `coverage.thresholds` in `vite.config.ts` (set at the coverage when task 3.2 was done: statements 94, branches 100, functions 94, lines 93; raise them as coverage grows, never lower them to make a build pass). Below a threshold Vitest exits 1, so the Test stage fails and Deploy never runs. The Jenkins Coverage plugin (`recordCoverage` in the Test stage's `post { always }`) only reports and shows trends; it has no quality gate, because its gates don't stop later stages.
- Lint reports: the Lint stage's gate is `npm run lint` (`--deny-warnings`, readable log). Its `post { always }` runs oxlint again as `--format checkstyle` into `reports/oxlint-checkstyle.xml` (`returnStatus: true`: a report, not a gate) and publishes it with `recordIssues` (Warnings Next Generation plugin, `checkStyle` tool, id `oxlint`). No Warnings NG quality gate, for the same reason as coverage.
- Parallel checks: Lint, Type-check and Test run as `parallel` branches of one `Checks` stage, in the same container and workspace (each writes its own files in `reports/`). `failFast false` on purpose: one build shows every problem and report; the checks take seconds, so stopping early saves nothing. Build stays after `Checks` (it needs them green).
- E2E tests: Playwright (`@playwright/test`, pinned exactly), one user journey in `e2e/`, config `playwright.config.ts` (Chromium only, serves `dist/` with `vite preview` on port 4173, `CI` → 1 retry so flaky tests show as "flaky", `forbidOnly`; trace + screenshot only on failure). They run in `Nightly checks` (nested stages Audit → E2E), so only for the timer or Build Now. Stage E2E has a per-stage agent `mcr.microsoft.com/playwright:v<same version>-noble` with `reuseNode true` (same workspace, no second executor) and `--ipc=host`; it runs `npm ci` again because Alpine's native Vite binaries don't run on Ubuntu. `post { failure { archiveArtifacts 'playwright-report/**, test-results/**' } }`. When upgrading Playwright, change the npm version and the image tag together. Vitest only includes `src/**/*.test.{ts,tsx}`.
- Deploy targets: local Docker staging (`:8081`) and production (`:8082`) first, Netlify later.
