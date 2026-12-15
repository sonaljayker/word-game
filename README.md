# LexiGrid — Modern Word Puzzle Game

A modern, responsive 5-letter word puzzle web application built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Daily Challenge**: One deterministic puzzle per UTC calendar day, persisted in Local Storage, with daily streak tracking and replay prevention after completion.
- **Unlimited Practice**: Unlimited random puzzles from a curated 5-letter answer dictionary, immediate-repetition avoidance, and separate practice statistics.
- **Game Engine**: Decoupled, React-independent TypeScript engine featuring a two-pass duplicate-letter evaluator, dictionary validation, and Hard Mode enforcement.
- **Accessibility & Themes**: Light, Dark, and System themes, High Contrast mode, Reduced Motion support, optional Web Audio sound effects, and screen-reader announcements.
- **Sharing**: Web Share API with automatic clipboard fallback and emoji grid previews (never exposing the secret word).
- **Persistence**: Versioned Local Storage (`wordle:*` keys) with safe JSON parsing, schema validation, cross-tab sync, and UTC rollover handling.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Testing**: Vitest, React Testing Library, Playwright
- **Deployment**: Multi-stage Docker + Nginx, Docker Compose, GitHub Actions

## Local Development

```bash
npm install
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Typecheck and build production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run strict TypeScript compiler checks |
| `npm test` | Run all Vitest unit and integration tests |
| `npm run test:unit` | Run unit tests only |
| `npm run test:integration` | Run React Testing Library integration tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |

## Docker Deployment

Build and run the production container on port `8080`:

```bash
docker compose up --build -d
```

Then open [http://localhost:8080](http://localhost:8080).

## MVP Architecture & Security Notes

- This is a frontend-only MVP; puzzle answers and Local Storage state live in the browser.
- The game engine (`src/features/game/engine`) is cleanly separated from React components so a future backend API (e.g., Java Spring Boot) can replace client-side answer validation without rewriting the UI.
