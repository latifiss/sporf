'use strict';

// Canonical domain entry point for football events.
// Reuse the existing Mongoose model to preserve its collection and stored documents.
const legacy = require('../match.model');

module.exports = {
  Event: legacy.Match,
  Match: legacy.Match, // deprecated compatibility export
};
