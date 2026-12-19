# Sports domain modules

Sport-specific application code belongs under `sports/{sport}`. Each sport owns its
ingestion workflows, provider adapters, domain services, and sport-specific jobs.
Shared infrastructure (database connection, HTTP middleware, authentication,
logging, and concurrency primitives) remains outside the sports domains.

## Current domain layout

```text
sports/
  football/
    ingestion/              # Normalization and persistence orchestration
    providers/
      uniscore/             # Provider-specific API mapping
    jobs/                   # Football ingestion and polling schedules
```

The existing `controllers/{sport}`, `models/{sport}`, and `routes/{sport}`
directories remain in place during this incremental migration to avoid breaking
public API imports. New football domain logic should be added under
`sports/football`; legacy entry points should delegate to the domain module until
their callers have been migrated.
