# Sporf

Sporf is a multi-sport data API built with Node.js, Express and MongoDB. It exposes sports data across football, basketball, cricket and rugby, with scheduled ingestion jobs for selected football data.

## Requirements

- Node.js 20+
- MongoDB 6+
- npm

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

Set `MONGODB_URI` and the required secrets in `.env` before starting the service. Never commit real environment files or credentials.

## Runtime commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the production HTTP server |
| `npm run dev` | Start with Node's watch mode |
| `npm test` | Run the Node.js test suite |
| `npm run test:watch` | Run tests in watch mode |

## Health checks

- `GET /health/live` indicates that the process is alive.
- `GET /health/ready` indicates whether required dependencies, currently MongoDB, are ready.

Use the readiness endpoint for load-balancer and deployment readiness checks. Liveness should not fail simply because a dependency is temporarily unavailable.

## Architecture

The existing domain modules are retained to avoid breaking established endpoint paths:

- `routes/`: HTTP route definitions.
- `controllers/`: request orchestration and response handling.
- `models/`: Mongoose schemas and persistence.
- `services/`: reusable business operations.
- `middleware/`: cross-cutting HTTP concerns.
- `jobs/`: scheduled ingestion and refresh tasks.
- `scripts/`: source-specific data collection and import scripts.
- `db/`: database connection lifecycle.
- `utils/`: shared helpers and validation.

The HTTP app is created in `app.js`; `server.js` owns process startup, database initialization, background-job registration and graceful shutdown. Importing the app in tests does not start a listener or schedule jobs.

## Operational notes

- Configure `CORS_ORIGINS` as a comma-separated allowlist. Do not use `*` with credentialed requests.
- Set `TRUST_PROXY=true` only when the service is behind a trusted reverse proxy.
- The API returns a request ID in the `X-Request-Id` response header and in normalized error payloads.
- Production errors intentionally avoid exposing stack traces or internal exception messages.
- Background jobs are currently registered after MongoDB connects. They should be migrated to explicitly managed, independently observable workers as the ingestion system is hardened.

## Engineering roadmap

1. Establish regression tests and API contract snapshots for every existing endpoint.
2. Separate ingestion adapters, domain services and persistence repositories.
3. Add bounded concurrency, retries with jitter, idempotent upserts and distributed job locks.
4. Add schema/index audits, pagination standards and query-plan checks.
5. Add structured application metrics, tracing, alerting and data freshness monitoring.
6. Introduce versioned API contracts and deprecation policy without breaking existing consumers.
