# Task Tracker

A small React To-Do app used as the target application for learning **CI/CD with Jenkins**.
The app is intentionally simple. The pipeline is the real project. See [PLAN.md](PLAN.md) for the learning plan.

## Stack

Vite · React · TypeScript · oxlint · localStorage (no backend)

## Getting started

Requires Node 22 (see `.nvmrc`).

```bash
npm ci                # install exact versions from package-lock.json
npm run dev           # start dev server at http://localhost:5173
npm run lint          # oxlint; warnings fail too (--deny-warnings)
npm run typecheck     # TypeScript type-check only, no output files
npm run format        # rewrite files with Prettier
npm run format:check  # fail if any file isn't Prettier-formatted (CI uses this)
npm test              # run all tests once
npm run test:ci       # the same, plus a JUnit XML report and code coverage in reports/; fails below the coverage thresholds (Jenkins uses this)
npm run test:watch    # re-run tests on save while developing
npm run test:e2e      # browser tests (Playwright) against dist/; run `npm run build` first, and once `npx playwright install chromium`
npm run build         # type-check + production build into dist/
```

## Jenkins (local, in Docker)

Requires Docker Desktop. First copy `.env.example` to `.env` and set `SMEE_URL` to your own channel from https://smee.io/new.

```bash
docker compose up -d --build   # build the images, start Jenkins at http://localhost:8080 and the smee relay
docker compose logs -f jenkins # follow the Jenkins log
docker compose logs -f smee    # watch webhook events reach Jenkins
docker compose down            # stop it (jobs, plugins and users are kept in the volume)
```

The Jenkins job is a **Multibranch Pipeline**: every branch with a [Jenkinsfile](Jenkinsfile) gets its own job. Builds start automatically: GitHub sends a webhook on every push, the `smee` container relays it to Jenkins, and Jenkins builds the branch that changed (a new branch gets a new job). `main` is also built every night (02:00 to 02:59 UTC) with extra checks (`npm audit`, then the Playwright E2E tests in the official Playwright Docker image); push and PR builds skip them to stay fast. **Build Now** runs them on any branch or PR. When E2E fails, the build keeps the Playwright HTML report, traces and screenshots under **Build Artifacts**.

Lint, type-check and tests run at the same time (a `parallel` stage); the production build runs only after all three pass.

Every build page in Jenkins shows three reports: **Tests** (Vitest, JUnit XML), **Coverage** (Vitest, Cobertura XML) and **oxlint** (lint issues by file and line, checkstyle XML).

## Pull requests

Every pull request gets its own Jenkins job (`PR-<number>`):

- Jenkins builds the PR **merged with the current `main`**, so it tests what `main` will look like after the merge.
- The result is reported back to GitHub as a commit status (`continuous-integration/jenkins/pr-merge`).
- `main` is protected: a PR can only be merged when that status is green.

## Docs

- [PLAN.md](PLAN.md): phase-by-phase learning plan
- [docs/guides/](docs/guides/): illustrated PDF concept guides
