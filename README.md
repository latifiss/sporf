# Sporf

Sporf is a multi-sport data API built with Node.js, Express and MongoDB. The API currently exposes football, basketball, cricket and rugby resources, alongside scheduled football data collection.

## Requirements

- Node.js 20 or 22
- MongoDB
- npm

## Local development

```bash
npm ci
cp .env.example .env
# Set MONGODB_URI and ACCESS_TOKEN_SECRET in .env
npm run dev
```

Never commit a real `.env` file or production credentials.

## Commands

| Command | Description |
| --- | --- |
| `npm start` | Start the HTTP service |
| `npm run dev` | Start with Node.js watch mode |
| `npm test` | Run the built-in Node.js test suite |
| `npm run test:watch` | Run tests in watch mode |

## Health endpoints

- `GET /health/live` checks whether the process is alive.
- `GET /health/ready` checks whether MongoDB is connected.

Use readiness for deployment traffic gating. Liveness deliberately does not depend on MongoDB availability.

## Current code organization

Sport-specific code is grouped inside each architectural folder. Keep the top-level folders stable:

- `routes/{sport}/`: sport-specific HTTP route definitions and endpoint mapping.
- `controllers/{sport}/`: sport-specific request handling.
- `models/{sport}/`: sport-specific Mongoose schemas and persistence models.
- `services/{sport}/`: sport-specific business operations.
- `middleware/`: shared request context, security and error handling.
- `jobs/{sport}/`: sport-specific scheduled ingestion and refresh jobs.
- `providers/{sport}/{provider}/`: sport-specific provider integrations.
- `ingestion/{sport}/`: sport-specific normalization and ingestion workflows.
- `scripts/`: provider-specific collection and import scripts.
- `db/`: database connection lifecycle.
- `utils/`: shared utilities and validation.
- `tests/`: automated tests.

`app.js` constructs the Express application without opening a listener. `server.js` owns process startup, database initialization, job registration and shutdown.

## Configuration

See `.env.example` for the supported runtime variables.

- `CORS_ORIGINS` is a comma-separated origin allowlist. Configure it explicitly for deployed clients.
- Do not combine wildcard CORS origins with credentialed requests.
- Set `TRUST_PROXY=true` only when deployed behind a trusted reverse proxy.
- Keep request bodies small; adjust `JSON_BODY_LIMIT` only for endpoints that genuinely need larger payloads.
- Configure a long, random `ACCESS_TOKEN_SECRET` and rotate exposed credentials.

## Reliability and known limitations

The current football jobs still contain legacy self-scheduling behavior. They are loaded only after MongoDB connects, but they do not yet expose a unified scheduler lifecycle, distributed locks, bounded concurrency or coordinated cancellation. Run a single ingestion worker instance until those protections are implemented.

The current tests are a starting point, not comprehensive endpoint coverage. Existing route behavior and data contracts must be captured before controller, model or route migrations.

## Engineering roadmap

1. Capture endpoint contracts and build regression/integration tests.
2. Refactor one domain slice at a time into route, controller, service, repository and provider adapter layers.
3. Make ingestion idempotent with unique indexes, atomic upserts, bounded concurrency, retry/backoff and distributed job locks.
4. Audit schemas, indexes, pagination, validation and MongoDB query plans.
5. Add job health, data freshness metrics, tracing, dashboards and alerts.
6. Add API versioning and documented deprecation policy without breaking current consumers.


## Canonical football event resource

New integrations should use `/api/events` for football event operations. The existing `/api/match` route remains available as a backward-compatible alias while clients migrate. Both routes currently delegate to the same handlers and preserve the existing response and MongoDB document contracts.

Sport modules are grouped by resource rather than by singular, inconsistent folder names. The canonical resource directories include `players/`, `teams/`, `events/` and `competitions/` across the sports, with football `highlights/` and `tv/` maintained as independent resource domains. Football additionally has `venues/` and `officials/`; basketball has `venues/`.

The same resource grouping is applied to the moved controllers and routes. Football event ingestion and scheduled event jobs live under `ingestion/football/events/` and `jobs/football/events/`; event business operations live under `services/football/events/`. Standings are grouped under each sport's `competitions/standings/` domain, with ingestion scripts under `scripts/<sport>/competitions/standings/`. Football and basketball have existing standings models; cricket and rugby have reserved folders but no invented model contract because the repository does not yet contain standings data sources for those sports. Football standings retain total, home and away views and now carry optional competition-format and phase metadata; basketball standings preserve stage/group structure and classify league, conference, division, group, cup and tournament tables. Football highlights and TV broadcasts live in standalone `highlights/` and `tv/` folders alongside `players/`, `teams/`, `events/` and `competitions/` across their models, controllers, routes and jobs. Their existing `/api/events/highlights` and `/api/events/tv` URLs are retained for compatibility. `app.js` mounts the grouped football highlight/TV routes and football/basketball standings routes. `/api/events` is the canonical football event endpoint, while `/api/match` remains a compatibility alias.

The event model entry point exports `Event` and `Match` as aliases of the same existing Mongoose model, preserving its collection and stored document shape. Provider payload keys and persisted legacy `match_id` fields are intentionally retained at the adapter/persistence boundary. This avoids an accidental database migration as part of a code-organization refactor.

This branch extends the resource grouping with dedicated standings, highlights and TV subdomains. It has not yet been validated with a local install, automated test run or full runtime smoke test. Review and run `npm ci` and `npm test` before merging. Some non-football domains still have fewer resource modules because the repository does not currently contain equivalent data models or ingestion jobs for every sport/resource combination.
