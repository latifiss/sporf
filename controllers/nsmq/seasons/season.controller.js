'use strict';
const Season = require('../../../models/nsmq/seasons/season.model');
const { createResourceController } = require('../shared/resource.controller');
module.exports = createResourceController(Season, {
  searchable: ['name', 'host_city', 'host_venue'],
  filterable: ['year', 'status'],
  sort: { year: -1 }
});
