# Football domain architecture

This document is the ownership contract for the football API. Resource code belongs under a resource folder in each layer; no football model, controller, or route file should sit directly in the sport root.

## Target resource map

```text
football/
  seasons/
  countries/
  leagues/
  competitions/
    standings/
    top-scorers/
  venues/
  fixtures/
    events/
    lineups/
    statistics/
    head-to-head/
    live/
    predictions/
    injuries/
  odds/
    live/
    pre-match/
    bets/
    bookmakers/
  players/
    profiles/
    statistics/
    squads/
    teams/
    transfers/
  teams/
    profiles/
    statistics/
    transfers/
    coaches/
    trophies/
    sidelined/
  highlights/
  tv/
```

The same resource ownership is applied independently in `models/football`, `controllers/football`, and `routes/football`. Each resource folder owns its model(s), controller(s), route(s), and an `index.js` barrel where useful. Shared provider adapters, normalizers, middleware, and infrastructure stay in their existing shared locations.

## Ownership and compatibility rules

- A fixture is the public football-event concept. Existing provider/database fields such as `match_id` remain unchanged at persistence and integration boundaries.
- Existing event, legacy match, lineup, incident, graph, player-of-the-match, and match-statistics functionality belongs to fixtures/events. Do not remove legacy match endpoints while migrating; keep their current URL aliases until a separately versioned deprecation.
- Competition standings and competition-scoped leaderboards belong to competitions. Player career statistics belong to players/statistics; team aggregates belong to teams/statistics.
- Player transfers and team transfer activity are related but not interchangeable. Preserve their existing data models and routes until schema and consumer comparisons prove they can share a canonical implementation.
- Team injuries and sidelined availability are related concepts, but retain the existing injury contract until the provider payload and API response semantics are compared.
- Channel catalogue and event broadcast scheduling belong to TV. Highlights and uploaded/general media belong to highlights/media, retaining the separate schemas and CRUD behaviour.
- Do not introduce duplicate Mongoose model names or silently change collection names, indexes, required fields, timestamps, or serialized response shapes during file moves.
- Before deleting a duplicate, compare schema fields, indexes, middleware, statics, exports, route paths, request validation, and every import/consumer. Merge missing behaviour first.

## Current implementation inventory

The current football implementation already has working resource groups for competitions/standings, events, highlights/media, players, teams, and TV/channels. The following existing files are the starting points to migrate into the target subfolders:

- `competitions/competition.model.js`, `competitions/standings/standing.model.js`, `competitions/top-players.model.js`, and `competitions/transfers.model.js`
- `events/event.model.js`, `events/eventDetails.model.js`, `events/eventIncidents*.model.js`, `events/eventWatchList.model.js`, `events/graph.model.js`, `events/lineups.model.js`, `events/match-stats.model.js`, `events/playerOfTheMatch.model.js`, and `events/statistics.model.js`
- `highlights/highlights.model.js` and `highlights/media.model.js` are distinct schemas and must both be retained
- `players/player.model.js`, `players/career.model.js`, `players/matches.model.js`, `players/national-team.model.js`, `players/performance.model.js`, and `players/transfers.model.js`
- `teams/team.model.js`, `teams/historical.model.js`, `teams/honours.model.js`, `teams/injury.model.js`, `teams/overall.model.js`, `teams/players.model.js`, `teams/squad.model.js`, and `teams/statistics.model.js`
- `tv/channel.model.js` and `tv/tv.model.js` are complementary models and both must be retained

## Gaps to implement, not fake with empty modules

The diagram includes first-class seasons, countries, leagues, venues, fixture H2H/live/prediction/statistics, odds (live and pre-match), bets, bookmakers, player squads/teams, coaches, trophies, and sidelined resources. A folder or barrel alone does not implement these resources. Each requires a confirmed upstream data contract, persistence schema, controller/service behaviour, route contract, ingestion mapping, and tests. Existing routes must remain available while these are added. The repository should not claim these capabilities until those layers and tests exist.

## Migration acceptance checks

1. No loose football files directly under `models/football`, `controllers/football`, or `routes/football`; every resource file is in a resource subfolder.
2. Every moved module has all relative imports updated, and every route remains mounted at its existing URL.
3. Every model export is registered exactly once; model names and collection names are stable.
4. Existing and new tests cover schema behaviour, controller behaviour, route registration, legacy aliases, and ingestion/provider normalization.
5. Run the full test suite and build from a clean install. Report actual results; do not infer success from a successful commit.
