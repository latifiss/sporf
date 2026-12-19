const test = require('node:test');
const assert = require('node:assert/strict');
const { mapEventToMatch } = require('../utils/football/mapEventToMatch');

test('maps provider event fields into the existing match contract', () => {
  const result = mapEventToMatch({
    id: 123,
    startTimestamp: 1770000000,
    tournament: { name: 'Premier League' },
    roundInfo: { round: 12, winnerCode: 1 },
    status: { code: 100, description: 'Ended', type: 'finished' },
    homeTeam: { name: 'Home FC' },
    awayTeam: { name: 'Away FC' },
    homeScore: { current: 2, period1: 1 },
    awayScore: { current: 0, period1: 0 },
    slug: 'home-away',
    lineup: 0,
  }, { match_id: 'provider-123', home_team_id: 10, away_team_id: 20 });

  assert.equal(result.match_id, 'provider-123');
  assert.equal(result.api_event_id, 123);
  assert.equal(result.competition_name, 'Premier League');
  assert.equal(result.round, '12');
  assert.equal(result.status_type, 'finished');
  assert.equal(result.home_team_name, 'Home FC');
  assert.equal(result.away_team_name, 'Away FC');
  assert.equal(result.home_team_id, 10);
  assert.equal(result.away_team_id, 20);
  assert.equal(result.homeScore_current, 2);
  assert.equal(result.awayScore_current, 0);
  assert.equal(result.finalResultOnly, false);
});

test('preserves existing values when provider omits optional fields', () => {
  const result = mapEventToMatch({}, {
    match_id: 'existing-1',
    competition_name: 'Existing League',
    home_team_name: 'Existing Home',
    away_team_name: 'Existing Away',
    startTimestamp: '1770000000',
    homeScore_current: 3,
  });

  assert.equal(result.competition_name, 'Existing League');
  assert.equal(result.home_team_name, 'Existing Home');
  assert.equal(result.away_team_name, 'Existing Away');
  assert.equal(result.startTimestamp, '1770000000');
  assert.equal(result.homeScore_current, 3);
});

test('does not turn a missing event timestamp into NaN', () => {
  const result = mapEventToMatch({ startTimestamp: null }, { startTimestamp: 1770000000 });
  assert.equal(result.startTimestamp, 1770000000);
});

test('rejects invalid provider timestamps', () => {
  assert.throws(
    () => mapEventToMatch({ startTimestamp: 'not-a-timestamp' }, {}),
    /invalid match start timestamp/
  );
});
