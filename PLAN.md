# Jenkins CI/CD Learning Plan

A hands-on path from "what is a pipeline?" to a production-grade Jenkins setup, built around a small React app.

**Decisions so far**

| Topic          | Choice                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------- |
| Jenkins        | Runs in Docker on this machine (Docker Desktop, Linux engine)                                |
| Source control | **Private** GitHub repo, so Jenkins must authenticate from day one                           |
| Deploy targets | Local Docker containers (staging + production) first, then **Netlify** for a real public URL |
| App stack      | Vite + React + TypeScript, oxlint, Prettier, Vitest + React Testing Library, Playwright      |

---

## The app: "Task Tracker" (a To-Do app with CI/CD hooks built in)

A plain To-Do app is a good choice because it keeps the front-end work small. We add a few features that exist only to make the CI/CD lessons visible:

1. **Build-info footer**, which shows `version · commit SHA · build #  · environment`. You'll see in the browser exactly which Jenkins build is running in staging vs production.
2. **`/version.json`**, a file generated at build time. The pipeline reads it after a deploy to check that the right build went live (a smoke test).
3. **Environment-driven config**: app title, an environment banner ("STAGING"), and a feature flag. These teach build-time vs runtime configuration.
4. **Unit tests + one E2E test**, so test, coverage and report stages have real data.
5. **localStorage persistence** for now, with no backend to maintain.

---

## How we'll work (for every task)

1. You say "start task X.Y".
2. I implement it (code, Jenkinsfile, Docker config) and explain **what** changed and **why**.
3. You push to GitHub and watch Jenkins react.
4. You review, ask questions, and maybe break something on purpose.
5. You tick the box here and we move on.

Each task lists: **Goal**, **Concepts**, and **Done when** (something you can observe).

---

## Phase 0: Foundations & Setup

_Get the app, the repo, and Jenkins running before writing any pipeline._

- [x] ~~**0.1 CI/CD mental model** (explanation only, no code)~~
  - ~~Concepts: CI vs Continuous Delivery vs Continuous Deployment; pipeline / stage / step; build artifact; controller vs agent; "build once, deploy many"; why pipelines live in code.~~
  - ~~Done when: you can describe the path from `git push` to production in your own words.~~

- [x] ~~**0.2 Scaffold the app and push it to a private GitHub repo**~~
  - ~~Vite + React + TS To-Do app (minimal UI), `git init`, `.gitignore`, first commit, push.~~
  - ~~Concepts: `package-lock.json` and reproducible installs; why `node_modules` is never committed.~~
  - ~~Done when: the repo exists on GitHub and `npm run dev` works locally.~~

- [x] ~~**0.3 Local quality scripts**~~
  - ~~Configure **oxlint** (already in the Vite template; a fast, Rust-based linter compatible with ESLint's rules), add Prettier and Vitest + RTL, plus `lint`, `typecheck`, `format:check`, `test`, `build` scripts.~~
  - ~~Concepts: _"If it doesn't run in a terminal, it can't run in CI."_ Each pipeline stage is just one of these scripts.~~
  - ~~Done when: all four scripts pass locally, and fail when you break something.~~

- [x] ~~**0.4 Run Jenkins in Docker**~~
  - ~~`docker-compose.yml` with a custom Jenkins image (Docker CLI included), a persistent `jenkins_home` volume, unlock, install plugins, create an admin user.~~
  - ~~Concepts: Jenkins architecture (controller, executors, plugins, `JENKINS_HOME`); why we persist the volume; Docker socket mounting (and its security cost, revisited in Phase 7).~~
  - ~~Done when: Jenkins is at `http://localhost:8080` and survives `docker compose down && up`.~~

---

## Phase 1: Your First Pipelines

_Learn the Jenkins basics: jobs, Jenkinsfile syntax, console output._

- [x] ~~**1.1 A Freestyle job (once, for context)**~~
  - ~~A click-configured job that runs a shell command.~~
  - ~~Concepts: what "Freestyle" is, and why the industry moved to Pipeline-as-Code.~~
  - ~~Done when: you've run it and seen its console output.~~

- [x] ~~**1.2 Inline Declarative Pipeline**~~
  - ~~A Pipeline job with the script pasted into the UI: `pipeline`, `agent`, `stages`, `stage`, `steps`, `echo`, `sh`.~~
  - ~~Concepts: Declarative syntax structure; workspaces; build numbers; Pipeline Graph View (the modern replacement for Stage View).~~
  - ~~Done when: a 3-stage "hello" pipeline runs green.~~

- [x] ~~**1.3 Pipeline from SCM: `Jenkinsfile` in the repo**~~
  - ~~Store a GitHub fine-grained Personal Access Token as a Jenkins credential and point the job at the private repo.~~
  - ~~Concepts: Pipeline-as-Code; credential types and IDs; how Jenkins checks out code.~~
  - ~~Done when: the job checks out your private repo and runs the repo's `Jenkinsfile`.~~

- [x] ~~**1.4 Build inside a Docker agent**~~
  - ~~`agent { docker { image 'node:22-alpine' } }`, so Node never has to be installed on Jenkins.~~
  - ~~Concepts: ephemeral, reproducible build environments; pinning tool versions; agent vs controller.~~
  - ~~Done when: `node -v` in the pipeline prints the container's Node version.~~

- [x] ~~**1.5 The core CI stages: Install, Lint, Test, Build**~~
  - ~~Concepts: `npm ci` vs `npm install`; fail-fast behaviour; exit codes decide pass/fail.~~
  - ~~Done when: a lint error you introduce on purpose turns the build red at the right stage.~~

- [x] ~~**1.6 Debugging & navigating builds**~~
  - ~~Console output, Pipeline Graph View, **Replay**, **Restart from stage**, build history, the workspace browser.~~
  - ~~Done when: you've fixed a failed build using Replay without pushing a commit.~~

---

## Phase 2: Triggers & GitHub Integration

_Make Jenkins react to `git push` automatically._

- [x] ~~**2.1 SCM polling** (`pollSCM`)~~
  - ~~Concepts: how polling works and why it's wasteful at scale.~~
  - ~~Done when: a push triggers a build within the polling interval.~~

- [x] ~~**2.2 GitHub webhooks through a tunnel**~~
  - ~~Jenkins is on `localhost`, so we relay GitHub webhooks with a **smee.io** client container (outbound-only, so Jenkins is never exposed to the internet).~~
  - ~~Concepts: webhooks vs polling; payloads; why public Jenkins instances get attacked.~~
  - ~~Done when: pushing a commit starts a build within seconds.~~

- [x] ~~**2.3 Multibranch Pipeline**~~
  - ~~Jenkins discovers every branch and builds it from its own `Jenkinsfile`.~~
  - ~~Concepts: branch indexing; `BRANCH_NAME`; `when { branch 'main' }` for main-only stages.~~
  - ~~Done when: a new `feature/*` branch gets its own job automatically.~~

- [x] ~~**2.4 Pull Request builds + GitHub status checks**~~
  - ~~GitHub Branch Source plugin with a **GitHub App** credential (the production-grade replacement for the PAT). Jenkins reports ✅/❌ back on the PR.~~
  - ~~Concepts: PR merge-commit builds; commit statuses/checks; branch protection ("require green build before merge").~~
  - ~~Done when: a PR can't be merged until Jenkins passes.~~

- [x] ~~**2.5 Scheduled builds** (`cron`)~~
  - ~~A nightly full build (e.g. with E2E) separate from fast PR builds.~~
  - ~~Concepts: `H` hashing in Jenkins cron syntax; fast feedback vs thorough checks.~~

---

## Phase 3: Testing & Quality Reporting

_Turn raw test output into dashboards, trends and quality gates._

- [x] ~~**3.1 JUnit test reports**~~
  - ~~Vitest JUnit reporter plus the `junit` step.~~
  - ~~Concepts: test result trends; "unstable" (yellow) vs "failed" (red) builds.~~
  - ~~Done when: the build page shows a test results graph and failed test names.~~

- [x] ~~**3.2 Code coverage + quality gate**~~
  - ~~Coverage plugin reading Vitest's Cobertura/LCOV output; the build fails below a threshold.~~
  - ~~Done when: deleting a test drops coverage and blocks the build.~~

- [x] ~~**3.3 Lint reports** (Warnings Next Generation)~~
  - ~~oxlint output in checkstyle format (`oxlint --format checkstyle`), with warnings shown per file and line in Jenkins.~~

- [x] ~~**3.4 Parallel stages**~~
  - ~~Lint, unit tests and type-check run in parallel.~~
  - ~~Concepts: `parallel`, `failFast`; measuring the time saved.~~

- [ ] **3.5 E2E tests with Playwright**
  - Run in the official Playwright Docker image; archive the HTML report, traces and screenshots **only on failure**.
  - Concepts: per-stage agents; headless browsers in CI; flaky tests.

- [ ] **3.6 `post` conditions & workspace hygiene**
  - `always` / `success` / `failure` / `unstable` / `changed` / `cleanup`, plus `cleanWs()`.

---

## Phase 4: Environment Variables, Parameters, Credentials, Artifacts

_Cover the topics that real pipelines most often get wrong._

- [ ] **4.1 Environment variables**
  - Built-ins (`BUILD_NUMBER`, `GIT_COMMIT`, `BRANCH_NAME`, `BUILD_URL`), the `environment {}` block, and passing them into Vite via `VITE_*` to power the build-info footer and `version.json`.
  - Concepts: variable scope (global vs stage); **build-time** env vars in front-end apps are baked into the bundle.
  - Done when: the footer shows the Jenkins build number and commit SHA.

- [ ] **4.2 Build parameters**
  - `parameters { choice / booleanParam / string }`, for example "skip E2E" or "target environment".
  - Concepts: "Build with Parameters"; when parameters are useful and when they're an anti-pattern.

- [ ] **4.3 Credentials, done properly**
  - Secret text, username/password and secret file; `withCredentials` and `credentials()`; log masking; generating a `.env` from a secret file.
  - Concepts: why you never `echo` a secret; Groovy string interpolation leaks (`"${SECRET}"` vs `'$SECRET'`); credential scopes; **front-end secrets aren't secret** once bundled.
  - Done when: a secret is used in a step and shows as `****` in logs.

- [ ] **4.4 Artifacts & versioning**
  - `archiveArtifacts` for `dist/`, fingerprinting, `stash`/`unstash` between stages, and a version scheme (`1.4.0+build.57`).
  - Done when: you can download any past build's `dist.zip` from Jenkins.

- [ ] **4.5 Pipeline options & speed**
  - `timeout`, `retry`, `buildDiscarder`, `disableConcurrentBuilds`, `timestamps`, plus caching npm downloads across builds.
  - Done when: a second build installs dependencies noticeably faster.

---

## Phase 5: Containerize & Deploy (Local Staging / Production)

_Build once, deploy many: real continuous delivery on your machine._

- [ ] **5.1 Dockerize the app**
  - A multi-stage `Dockerfile` (Node build stage, then nginx runtime), `.dockerignore`, and an SPA-friendly nginx config.
  - Concepts: small images; layer caching; why nginx serves a built SPA.

- [ ] **5.2 Build, tag & push the image from Jenkins**
  - A local Docker registry container; tags `:<git-sha>`, `:<build-number>`, `:latest`; registry credentials in Jenkins.
  - Concepts: immutable artifacts; why the SHA tag matters more than `latest`.

- [ ] **5.3 Runtime configuration: one image, any environment**
  - Move env-specific config (title, banner, flags) out of the bundle into an `env-config.js` written when the container starts.
  - Concepts: **build-time vs runtime config**; the "build once, deploy many" principle. This is one of the most important lessons.
  - Done when: the _same_ image shows "STAGING" on one port and production config on another.

- [ ] **5.4 Auto-deploy to staging + smoke test**
  - Every green `main` build deploys to the staging container (`localhost:8081`), then `curl`s `/version.json` and checks the commit SHA.
  - Done when: a push to `main` shows up on staging automatically, and the check proves it.

- [ ] **5.5 Manual approval gate → production**
  - An `input` step ("Deploy to production?"), restricted approvers, a timeout, plus `milestone` and `lock` to prevent overlapping deploys. Production runs at `localhost:8082`.
  - Concepts: Continuous Delivery vs Continuous Deployment in practice; promotion vs rebuild.

- [ ] **5.6 Rollback**
  - A parameterized "deploy version X" job that redeploys an earlier image tag.
  - Done when: you roll production back to the previous build in under a minute.

---

## Phase 6: Cloud Deployment (Netlify)

_Deploy to the real internet, as many front-end teams do._

- [ ] **6.1 Deploy to Netlify from Jenkins**
  - The Netlify auth token and site ID as Jenkins credentials, with `netlify-cli` deploys from the pipeline.
- [ ] **6.2 Preview deployments per Pull Request**
  - Each PR gets its own preview URL, posted back to the GitHub PR.
- [ ] **6.3 Release flow with Git tags**
  - Pushing tag `v1.2.0` triggers a production release (`buildingTag()`); generate changelog and release notes.
  - Concepts: trunk-based development vs release branches; semantic versioning.

---

## Phase 7: Advanced Jenkins & Production Hardening

_The parts that separate a working pipeline from a well-run CI platform._

- [ ] **7.1 Notifications**
  - Slack/Discord webhook or email on failure, on recovery ("back to green"), and on production deploy.
- [ ] **7.2 Scripted Pipeline & Groovy essentials**
  - `script {}` blocks, loops, conditionals, and how Scripted differs from Declarative (and when to use each).
- [ ] **7.3 Jenkins Shared Library**
  - Extract reusable steps (`nodeCI()`, `deployTo(env)`) into a separate repo with `vars/*.groovy` and `@Library`.
  - Concepts: how platform teams standardize pipelines across hundreds of repos.
- [ ] **7.4 Distributed builds: dedicated agents**
  - Add an agent container (inbound/SSH), labels, executors, and set the controller to **0 executors**.
  - Concepts: why builds shouldn't run on the controller; scaling out.
- [ ] **7.5 Matrix builds**
  - Test on Node 20 and 22 (or several browsers) with the `matrix` directive.
- [ ] **7.6 Jenkins Configuration as Code (JCasC)**
  - Rebuild your whole Jenkins (plugins, credentials, security, jobs) from YAML in git, then delete the volume and restore it in minutes.
  - Concepts: treating CI infrastructure like application code; seed jobs / Job DSL.
- [ ] **7.7 Security hardening**
  - Matrix/role-based authorization, folder-scoped credentials, the script approval sandbox, replacing the raw Docker socket, `npm audit` and secret scanning (gitleaks) as pipeline stages.
- [ ] **7.8 Operations**
  - Backups, upgrading Jenkins and plugins safely, disk cleanup, build retention, basic monitoring.

---

## Phase 8: Capstone & Wrap-up

- [ ] **8.1 Final pipeline walkthrough**: a diagram and line-by-line review of the full production pipeline you built.
- [ ] **8.2 Break-and-fix drills**: I break things in realistic ways (expired token, flaky test, full disk, bad deploy) and you diagnose them.
- [ ] **8.3 Concept mapping to other tools**: how everything here maps to GitHub Actions / GitLab CI, so the knowledge transfers.

---

## Local ports cheat-sheet

| Service               | URL                   |
| --------------------- | --------------------- |
| Jenkins               | http://localhost:8080 |
| Local Docker registry | localhost:5000        |
| Staging               | http://localhost:8081 |
| Production            | http://localhost:8082 |
| Vite dev server       | http://localhost:5173 |
