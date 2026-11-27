# CLAUDE.md

Learning project: mastering CI/CD with **Jenkins** using a small React app as the build target.
The user is an experienced front-end engineer and new to Jenkins. The pipeline is the focus, not the app.

## How we work

- Follow [PLAN.md](PLAN.md). Implement **one task at a time**, explain what changed and **why** (with real-world context), then stop and wait for the user's review. Never batch tasks.
- The user ticks tasks off in PLAN.md after reviewing.
- Keep front-end changes minimal. Only add app features a CI/CD lesson needs.
- PDF concept guides: use the `learning-guide-pdf` skill (`.claude/skills/learning-guide-pdf/`).

## App

- Vite + React + TypeScript, Node 22 (`.nvmrc`), oxlint, localStorage persistence.
- Todo logic lives in a pure reducer: `src/todos/todosReducer.ts`. State + persistence: `src/todos/useTodos.ts`.
- Scripts: `npm run dev | lint | build | preview`. Pipelines use `npm ci`, never `npm install`.

## Decisions

- GitHub repo is **private**, so Jenkins needs credentials to check it out.
- Jenkins runs in Docker on Windows (Docker Desktop, Linux engine).
- Deploy targets: local Docker staging (`:8081`) and production (`:8082`) first, Netlify later.
