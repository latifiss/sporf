const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeMatch } = require('../sports/football/ingestion/matchNormalizer');
const valid = { match_id: 123, competition_name: 'Premier League', home_team_name: 'Home FC', away_team_name: 'Away FC', startTimestamp: '1770000000' };

test('normalizes identifier and timestamp', () => {
  const result = normalizeMatch(valid);
  assert.equal(result.match_id, '123');
  assert.equal(result.startTimestamp, 1770000000);
});
test('skips records without identifiers', () => assert.equal(normalizeMatch({}), null));
test('rejects missing required names', () => assert.throws(() => normalizeMatch({ ...valid, home_team_name: '' }), /home_team_name/));
test('rejects invalid or negative timestamps', () => {
  assert.throws(() => normalizeMatch({ ...valid, startTimestamp: 'invalid' }), /startTimestamp/);
  assert.throws(() => normalizeMatch({ ...valid, startTimestamp: -1 }), /startTimestamp/);
});
