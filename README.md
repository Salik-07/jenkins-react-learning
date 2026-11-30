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
npm test              # run all tests once (CI uses this)
npm run test:watch    # re-run tests on save while developing
npm run build         # type-check + production build into dist/
```

## Jenkins (local, in Docker)

Requires Docker Desktop.

```bash
docker compose up -d --build   # build the image and start Jenkins at http://localhost:8080
docker compose logs -f jenkins # follow the Jenkins log
docker compose down            # stop it (jobs, plugins and users are kept in the volume)
```

Builds start automatically: Jenkins polls `main` every 2 minutes and builds when it finds a new commit (see `triggers` in the [Jenkinsfile](Jenkinsfile)).

## Docs

- [PLAN.md](PLAN.md): phase-by-phase learning plan
- [docs/guides/](docs/guides/): illustrated PDF concept guides
