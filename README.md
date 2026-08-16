# Test01 Task Board

A small full-stack task board used to demonstrate a working Cursor Cloud Agent
development environment. The backend is an Express REST API; the frontend is a
zero-build static Kanban board served by the same server.

## Tech stack

- **Runtime:** Node.js (>= 20)
- **Server:** Express 4
- **Frontend:** vanilla HTML/CSS/JS (no build step)
- **Unit/integration tests:** `node:test` + `supertest`
- **End-to-end tests:** Playwright (Chromium)
- **Lint:** ESLint 9 (flat config)

## Getting started

```bash
npm install                       # install dependencies
npx playwright install chromium   # install the e2e browser (first time only)
npm run dev                       # start the dev server with hot reload
```

Then open http://localhost:3000.

## Commands

| Command | Description |
| --- | --- |
| `npm start` | Start the production server (`node server.js`). |
| `npm run dev` | Start the server with `--watch` hot reload. |
| `npm test` | Run unit/integration tests (`node --test`). |
| `npm run test:e2e` | Run Playwright end-to-end tests (auto-starts the server). |
| `npm run lint` | Lint the project with ESLint. |

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port the server listens on. |
| `HOST` | `0.0.0.0` | Interface the server binds to. |
| `DATA_FILE` | `./data/tasks.json` | JSON file used to persist tasks. Set to empty to run in-memory. |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check + task count. |
| `GET` | `/api/tasks` | List all tasks. |
| `POST` | `/api/tasks` | Create a task `{ "title": "…" }`. |
| `PATCH` | `/api/tasks/:id` | Update `title` and/or `status` (`todo`/`doing`/`done`). |
| `DELETE` | `/api/tasks/:id` | Delete a task. |

## Cloud Agent environment

`.cursor/environment.json` installs dependencies and the Chromium browser used by
Playwright, then runs the dev server in a persistent `dev-server` terminal on port
3000.
