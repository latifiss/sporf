# NSMQ API

The NSMQ domain models Ghana's National Science & Maths Quiz as seasons containing contests/events. Events contain participating schools and ordered quiz rounds; rounds contain questions; adjudicated answers update scores; finalized contests produce result records and leaderboard data.

## School profiles

School records support optional `x_url`, `facebook_url`, `instagram_url` and `tiktok_url` fields for the school's social profiles. All three are optional and default to an empty string; school creation and updates do not require them.

## Event types
- regional: regional competitions.
- qualifiers: qualification contests and qualification tie-breakers.
- nationals: National Championship contests.
- friendly: exhibition, practice and friendly contests.

Event type is independent of stage. Supported stages: regional_qualifiers, preliminary, one_eighth, quarter_final, semi_final, grand_final, friendly and other. A contest supports two to four schools, accommodating three-school national contests and four-school regional contests.

## Quiz format
1. general_questions: subject questions across Biology, Chemistry, Physics and Mathematics. Questions can record their subject and partial-credit outcome.
2. speed_race: buzzer-led questions; record the school that buzzed and response time.
3. problem_of_the_day: a multi-step problem with configurable partial credit.
4. true_false: statements answered true/false, including pass/throw-over.
5. riddles: progressive clues, with the award based on the clue at which the answer is found.

tie_breaker and custom are available for special formats. Rounds store sequence, duration, subjects, status, scoring rules and per-school score breakdowns.

### Scoring
The API supplies editable baseline presets: General Questions +3, Speed Race +3, Problem of the Day up to 10 with partial credit, True/False +2/-1, and Riddles 5/4/3 by clue. These are defaults, not immutable rules. Set the scoring object on each round to match the official published rules for that season or qualifier. The NSMQ format and scoring have changed across editions; historical contests should retain their actual rules.

## Endpoints
All routes are mounted under /api/nsmq.

| Resource | Routes |
|---|---|
| Schools | GET/POST /schools; POST /schools/batch; GET/PUT/PATCH/DELETE /schools/:id |
| Seasons | GET/POST /seasons; POST /seasons/batch; GET/PUT/PATCH/DELETE /seasons/:id |
| Events | GET/POST /events; POST /events/batch; GET/PUT/PATCH/DELETE /events/:id |
| Event discovery | GET /events/live; GET /events/upcoming; GET /events/school/:schoolId; POST /events/:id/rounds/initialize |
| Rounds | GET/POST /rounds; POST /rounds/batch; GET /rounds/event/:eventId; GET/PUT/PATCH/DELETE /rounds/:id |
| Questions | GET/POST /questions; POST /questions/batch; POST /questions/:id/answers; GET/PUT/PATCH/DELETE /questions/:id |
| Results | GET/POST /results; POST /results/batch; POST /results/event/:eventId/finalize; GET /results/event/:eventId; GET /results/leaderboard; GET /results/top-runners-up; GET/PUT/PATCH/DELETE /results/:id |

List endpoints support page and limit (maximum 100). Search uses search or q. Resource filters include region, year, season_year, type, stage, status, event, round, subject, difficulty and category where applicable.

## Suggested ingestion sequence
1. Create a season with year, dates, host venue and the published qualification policy.
2. Create the participating schools. Include any available X, Facebook, Instagram or TikTok profile URLs; these fields are optional.
3. Create each event with season, type, stage, region, schedule, venue and two to four participant school IDs.
4. Call POST /events/:id/rounds/initialize to create the five standard rounds in order, then adjust scoring to the published rules for that season. The endpoint refuses to duplicate existing rounds.
5. Add questions to each round. Answer keys and explanations are excluded from ordinary question reads.
6. Submit adjudicated answers to POST /questions/:id/answers. A pass/throw-over uses { schoolId, passed: true }.
7. Finalize with POST /results/event/:eventId/finalize. A tied top score is flagged for a separate tie-breaker event.
8. Read contest results and GET /results/leaderboard?year=2026.

## Important behavior
- Collections are isolated: nsmq_schools, nsmq_seasons, nsmq_events, nsmq_rounds, nsmq_questions and nsmq_results.
- Question correct_answer and explanation are hidden from normal reads.
- Answer submission uses a MongoDB transaction so question, round and event totals remain consistent. Use a replica set or MongoDB Atlas deployment with transaction support.
- This is a CRUD and ingestion API. It does not scrape the NSMQ website or seed historical data. Store verified source article URLs in source_url.
- Finalization ranks the schools in one contest. GET /results/top-runners-up?year=2026 ranks regional contest runners-up by their recorded score as a data view; it does not decide the number of slots, cut-off or tie-break policy. Those vary by edition and must be entered from the official season rules.
- Automatic answer matching normalizes text and checks accepted alternatives. The API is an ingestion/scoring aid, not a replacement for the quiz mistress or official adjudication. Human scorekeepers should resolve spelling, units, partial-credit and ambiguous-answer decisions before submitting outcomes.

## Sources used for the domain design
- NSMQ official history: https://www.nsmq.com.gh/post/how-it-all-begun-the-nsmq-story
- NSMQ official 2026 championship format and participating-school categories: https://www.nsmq.com.gh/post/nsmq-2026-174-contenders-ready-one-trophy-awaits
- NSMQ official 2026 regional qualifiers announcement: https://www.nsmq.com.gh/post/nsmq-2026-regional-qualifiers-to-be-held-after-wassce
- NSMQ official contest score breakdown: https://www.nsmq.com.gh/post/nsmq-2026-st-john-s-school-marches-to-quarter-finals-with-55-points
- NSMQ official regional contest with four participating schools: https://www.nsmq.com.gh/post/nsmq-2026-senya-shs-wesley-girls-high-school-and-enyan-denkyira-shs-qualify-for-nationals-on-the