'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const NSMQ = require('../models/nsmq');
const School = require('../models/nsmq/schools/school.model');
const Event = require('../models/nsmq/events/event.model');
const Round = require('../models/nsmq/rounds/round.model');
const Question = require('../models/nsmq/questions/question.model');

test('NSMQ application routes and all domain models load', () => {
  assert.ok(app);
  for (const model of Object.values(NSMQ)) assert.ok(model);
});

test('NSMQ school social profile URLs are optional and default to empty strings', () => {
  const school = new School({ name: 'Example School', slug: 'example-school' });
  assert.equal(school.validateSync(), undefined);
  assert.equal(school.x_url, '');
  assert.equal(school.facebook_url, '');
  assert.equal(school.instagram_url, '');
  assert.equal(school.tiktok_url, '');

  const withProfiles = new School({
    name: 'Profile School',
    slug: 'profile-school',
    x_url: 'https://x.com/example',
    facebook_url: 'https://facebook.com/example',
    instagram_url: 'https://www.instagram.com/example',
    tiktok_url: 'https://www.tiktok.com/@example'
  });
  assert.equal(withProfiles.validateSync(), undefined);
  assert.equal(withProfiles.x_url, 'https://x.com/example');
  assert.equal(withProfiles.facebook_url, 'https://facebook.com/example');
  assert.equal(withProfiles.instagram_url, 'https://www.instagram.com/example');
  assert.equal(withProfiles.tiktok_url, 'https://www.tiktok.com/@example');
});

test('NSMQ event types and championship stages are explicit and independent', () => {
  assert.deepEqual(Event.schema.path('type').enumValues, ['regional', 'qualifiers', 'nationals', 'friendly']);
  assert.ok(Event.schema.path('stage').enumValues.includes('grand_final'));
  assert.equal(Event.collection.name, 'nsmq_events');
});

test('NSMQ contests support three-school and four-school events', () => {
  const participants = ['64b000000000000000000001', '64b000000000000000000002', '64b000000000000000000003'].map(school => ({ school }));
  const base = { title: 'Contest', season: '64b000000000000000000004', season_year: 2026, type: 'nationals' };
  assert.equal(new Event({ ...base, slug: 'contest-1', participants }).validateSync(), undefined);
  assert.equal(new Event({ ...base, slug: 'regional-1', type: 'regional', participants: [...participants, { school: '64b000000000000000000005' }] }).validateSync(), undefined);
});

test('NSMQ round scoring presets are applied and can be overridden', async () => {
  const round = new Round({ event: '64b000000000000000000001', code: 'true_false', name: 'True or False', sequence: 4 });
  await round.validate();
  assert.equal(round.scoring.correct_points, 2);
  assert.equal(round.scoring.incorrect_points, -1);
  const custom = new Round({ event: '64b000000000000000000001', code: 'true_false', name: 'True or False', sequence: 4, scoring: { correct_points: 4, incorrect_points: -2, pass_points: 0 } });
  await custom.validate();
  assert.equal(custom.scoring.correct_points, 4);
  assert.equal(custom.scoring.incorrect_points, -2);
  const zeroPointRule = new Round({ event: '64b000000000000000000001', code: 'true_false', name: 'Custom zero rule', sequence: 5, scoring: { correct_points: 0, incorrect_points: 0, custom: true } });
  await zeroPointRule.validate();
  assert.equal(zeroPointRule.scoring.correct_points, 0);
});

test('NSMQ question answer keys remain hidden from normal reads', () => {
  assert.equal(Question.schema.path('correct_answer').options.select, false);
  assert.equal(Question.schema.path('explanation').options.select, false);
  assert.equal(Question.schema.path('answers').options.select, false);
  assert.equal(Question.collection.name, 'nsmq_questions');
});

test('NSMQ collections are isolated from existing sports domains', () => {
  assert.deepEqual(Object.values(NSMQ).map(model => model.collection.name).sort(), ['nsmq_events', 'nsmq_questions', 'nsmq_results', 'nsmq_rounds', 'nsmq_schools', 'nsmq_seasons']);
});