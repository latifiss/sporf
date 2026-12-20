# Sports domain architecture

Sport-specific application code belongs under `sports/{sport}`. Each sport owns its
HTTP routes, controllers, persistence models, domain services, ingestion workflows,
provider integrations, and scheduled jobs.

```text
sports/
  football/
    controllers/
    ingestion/
    jobs/
    models/
    providers/
      uniscore/
    routes/
    services/
  basketball/
    controllers/
    models/
    routes/
    services/
  cricket/
    controllers/
    models/
    routes/
  rugby/
    controllers/
    models/
    routes/
shared/
  middleware/
  infrastructure/
  utils/
```

## Conventions

- Keep sport-specific code inside its sport domain.
- Keep cross-sport infrastructure, middleware, configuration, database setup,
  logging, and generic utilities outside `sports/{sport}`.
- Keep provider-specific response mapping inside
  `sports/{sport}/providers/{provider}`.
- Keep ingestion orchestration and persistence rules inside the sport domain.
- Keep route files thin: register endpoints and delegate to controllers.
- Controllers handle HTTP concerns; services own business rules and persistence.
- Models define persistence schemas; they should not import controllers or routes.

## Compatibility

Legacy paths under `controllers/{sport}`, `models/{sport}`, `routes/{sport}`,
and selected `services` locations are compatibility entry points. New application
code and route registration should import from `sports/{sport}`. Remove legacy
wrappers only after external consumers and internal imports have migrated.
