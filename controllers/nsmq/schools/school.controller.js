'use strict';
const School = require('../../../models/nsmq/schools/school.model');
const { createResourceController } = require('../shared/resource.controller');
module.exports = createResourceController(School, {
  searchable: ['name', 'short_name', 'town', 'region'],
  filterable: ['region', 'district', 'category', 'school_type', 'is_active'],
  sort: { name: 1 }
});
