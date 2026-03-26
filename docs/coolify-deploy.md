# Deploy in Coolify

This project is ready for deployment in Coolify using Docker Compose.

## Prerequisites

- Coolify instance with Docker runtime.
- Git repository connected to Coolify.
- Environment variables configured in Coolify.

## Recommended service setup

Two ready-to-use Compose variants are available:

- `docker-compose.coolify.yml` - recommended, backend is private, frontend uses `/api` proxy.
- `docker-compose.coolify.public-backend.yml` - backend is published externally.

1. Create a new **Docker Compose** resource in Coolify.
2. Point it to this repository and branch.
3. Choose one Compose file from the list above.
4. Configure the following environment variables in Coolify:

```env
POSTGRES_DB=fittracker
POSTGRES_USER=postgres
POSTGRES_PASSWORD=strong-password
JWT_SECRET=change-me-to-strong-secret
TELEGRAM_BOT_TOKEN=replace-with-real-token
API_URL=/api
FRONTEND_URL=https://your-domain.tld
CORS_ORIGINS=https://your-domain.tld
```

For the public-backend variant also add:

```env
BACKEND_PORT=53000
API_URL=https://api.your-domain.tld
FRONTEND_URL=https://app.your-domain.tld
CORS_ORIGINS=https://app.your-domain.tld
```

## Ports and routing

- `frontend` exposes internal container port `80` and serves the UI.
- `frontend` proxies `/api/*` to `backend` automatically.
- `backend` is internal-only (`53000`) and not published by default.
- `postgres` and `redis` are internal-only and not published externally.

For `docker-compose.coolify.public-backend.yml`:

- `backend` is published on `${BACKEND_PORT}`.
- `frontend` uses direct API URL via `API_URL` (for example `https://api.your-domain.tld`).

This setup avoids public backend exposure and eliminates browser CORS issues.

## Health checks

- Backend liveness: `/health/live`
- Backend readiness: `/health/ready`
- Frontend health: `/healthz`

Coolify and Docker use these endpoints to validate service state during deployment.

## Database schema sync

`backend` runs `prisma db push` on startup before launching the app.
For strict migration-based flow, replace it with `prisma migrate deploy`.

## Verify deployment

After deploy, check:

- Frontend: `https://your-domain.tld`
- Backend docs (through frontend domain if routed): `https://your-domain.tld/api/docs`
- Health endpoints:
  - `https://your-domain.tld/healthz`
  - `https://your-domain.tld/api/health/live`
  - `https://your-domain.tld/api/health/ready`

## Dual-domain setup (`app.*` + `api.*`)

Use this when frontend and backend must run on different public domains.

### 1) Compose file

- Use `docker-compose.coolify.public-backend.yml`.

### 2) Coolify domains

- For `frontend`, set domain: `app.your-domain.tld` (container port `80`).
- For `backend`, set domain: `api.your-domain.tld` (container port `53000`).
- Enable HTTPS certificates for both domains.

### 3) Required environment variables

```env
API_URL=https://api.your-domain.tld
FRONTEND_URL=https://app.your-domain.tld
CORS_ORIGINS=https://app.your-domain.tld
BACKEND_PORT=53000
JWT_SECRET=change-me-to-strong-secret
TELEGRAM_BOT_TOKEN=replace-with-real-token
POSTGRES_PASSWORD=strong-password
```

### 4) Post-deploy checks

- `https://app.your-domain.tld/healthz` returns `ok`.
- `https://api.your-domain.tld/health/live` returns success.
- `https://api.your-domain.tld/health/ready` reports `database: up`.
- Frontend requests go to `https://api.your-domain.tld/...`.

### Troubleshooting

- CORS errors: verify `CORS_ORIGINS` exactly matches frontend origin.
- Backend unhealthy: check `/health/ready` and database connectivity.
- Auth failures: verify `TELEGRAM_BOT_TOKEN` and `JWT_SECRET`.
