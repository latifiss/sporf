'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../app');
const BasketballCompetition = require('../models/basketball/competitions/competition.model');
const BasketballStanding = require('../models/basketball/competitions/standings/standing.model');
const BasketballPlayer = require('../models/basketball/players/player.model');
const BasketballTeam = require('../models/basketball/teams/team.model');
const BasketballStatistics = require('../models/basketball/events/statistics.model');

test('basketball application routes and domain modules load', () => {
  assert.ok(app);
  assert.ok(BasketballCompetition);
  assert.ok(BasketballStanding);
  assert.ok(BasketballPlayer);
  assert.ok(BasketballTeam);
  assert.ok(BasketballStatistics);
});

test('basketball player identity is unique without making the team relationship unique', () => {
  assert.equal(BasketballPlayer.schema.path('player_id').options.unique, true);
  assert.notEqual(BasketballPlayer.schema.path('team_id').options.unique, true);
});

test('basketball team and competition identities have dedicated unique identifiers', () => {
  assert.equal(BasketballTeam.schema.path('team_id').options.unique, true);
  assert.equal(BasketballCompetition.schema.path('competition_id').options.unique, true);
});

test('basketball standings retain the existing collection for backwards compatibility', () => {
  assert.equal(BasketballStanding.collection.name, 'standings');
});
