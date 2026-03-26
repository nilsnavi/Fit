# Container Ignore Policy

This document defines how to keep `.gitignore` and `.dockerignore` consistent in this repository.

## Goals

- Keep Docker build context small and deterministic.
- Prevent leaking local secrets and runtime artifacts into images.
- Keep VCS clean from generated files and local machine noise.

## Scope

- Root-level VCS ignores: `/.gitignore`
- Service-level Docker ignores:
  - `backend/.dockerignore`
  - `frontend/.dockerignore`

## What must be ignored in both Git and Docker

- Dependency directories: `node_modules/`
- Build output: `dist/`
- Logs: `*.log`, `npm-debug.log*`, `yarn-*.log*`, `pnpm-debug.log*`
- OS/editor noise: `.DS_Store`, `Thumbs.db`, `.idea/`, `.vscode/`
- Local environment files: `.env`, `.env.*` (except explicit examples)

## What is Git-only or service-specific

- Git-only examples and exceptions:
  - Keep `*.env.example` tracked.
- Backend-specific local data:
  - `backend/prisma/dev.db`
  - `backend/prisma/dev.db-journal`
  - `*.sqlite`, `*.sqlite3`
- Frontend-specific cache/build helpers:
  - `frontend/.vite/`

## Why `.dockerignore` differs from `.gitignore`

- `.dockerignore` should optimize build context transfer and prevent accidental `COPY` of local artifacts.
- `.gitignore` should protect repository history and developer workflow.
- Some entries overlap by design; some remain service-specific.

## Change Checklist

When adding new tooling or generated files:

1. Add ignore rules to the relevant service `.dockerignore`.
2. Add matching root `.gitignore` rule when it should never be committed.
3. Preserve tracked templates/examples (for example, keep `*.env.example`).
4. Run a local image build to verify no required files are excluded.

## PR Checklist (Ignore Rules)

- [ ] New generated files are ignored.
- [ ] Sensitive local files are excluded from Docker context.
- [ ] `*.env.example` files remain tracked.
- [ ] Ignore updates are applied consistently across backend/frontend where relevant.
