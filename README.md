# LexiGrid — Modern Word Puzzle Game (Frontend + Backend)

A modern, responsive 5-letter word puzzle web application organized into `frontend/` and `backend/` services.

## Project Structure

```text
word-game/
├── frontend/               # React + TypeScript + Vite + Tailwind CSS UI
│   ├── src/
│   ├── tests/
│   ├── Dockerfile
│   └── nginx.conf          # Serves SPA & proxies /api/ to backend
├── backend/                # Express + TypeScript REST API
│   ├── src/
│   ├── tests/
│   └── Dockerfile
├── docker-compose.yml      # Runs backend (3001) + frontend (8080)
└── .github/workflows/ci.yml
```

## Local Development

Run the backend API on port `3001`:

```bash
cd backend
npm install
npm run dev
```

In a second terminal, run the frontend dev server (with `/api` proxied to `localhost:3001`):

```bash
cd frontend
npm install
npm run dev
```

## Verification Commands

### Backend (`backend/`)
- `npm test` — Vitest + Supertest API tests
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build` — Compile to `dist/`

### Frontend (`frontend/`)
- `npm test` — Vitest + React Testing Library unit & integration tests
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build` — Build production bundle to `dist/`
- `npm run test:e2e` — Playwright E2E tests

## Docker Deployment

Build and start both `backend` (port `3001`) and `frontend` (port `8080`):

```bash
docker compose up --build -d
```

Then open [http://localhost:8080](http://localhost:8080).
