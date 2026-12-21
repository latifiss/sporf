const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeEvent } = require('../ingestion/football/events/eventNormalizer');
const valid = { event_id: 123, competition_name: 'Premier League', home_team_name: 'Home FC', away_team_name: 'Away FC', startTimestamp: '1770000000' };

test('normalizes identifier and timestamp', () => {
  const result = normalizeEvent(valid);
  assert.equal(result.match_id, '123');
  assert.equal(result.startTimestamp, 1770000000);
});
test('skips records without identifiers', () => assert.equal(normalizeEvent({}), null));
test('rejects missing required names', () => assert.throws(() => normalizeEvent({ ...valid, home_team_name: '' }), /home_team_name/));
test('rejects invalid or negative timestamps', () => {
  assert.throws(() => normalizeEvent({ ...valid, startTimestamp: 'invalid' }), /startTimestamp/);
  assert.throws(() => normalizeEvent({ ...valid, startTimestamp: -1 }), /startTimestamp/);
});
