'use strict';
const mongoose = require('mongoose');

const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
const pagination = query => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 25));
  return { page, limit, skip: (page - 1) * limit };
};

function createResourceController(Model, { searchable = [], filterable = [], populate = [], sort = { createdAt: -1 } } = {}) {
  const create = async (req, res) => {
    try { const doc = await Model.create(req.body); return res.status(201).json({ success: true, data: doc }); }
    catch (error) { return res.status(400).json({ success: false, error: error.message }); }
  };
  const createMany = async (req, res) => {
    if (!Array.isArray(req.body) || !req.body.length) return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
    try { const docs = await Model.insertMany(req.body, { ordered: false }); return res.status(201).json({ success: true, count: docs.length, data: docs }); }
    catch (error) { return res.status(400).json({ success: false, error: error.message, insertedCount: error.insertedDocs?.length || 0 }); }
  };
  const getAll = async (req, res) => {
    try {
      const { page, limit, skip } = pagination(req.query);
      const filter = {};
      for (const key of filterable) if (req.query[key] !== undefined) filter[key] = req.query[key];
      const term = req.query.search || req.query.q;
      if (term && searchable.length) {
        const expression = new RegExp(escapeRegex(term), 'i');
        filter.$or = searchable.map(field => ({ [field]: expression }));
      }
      const query = Model.find(filter).sort(sort).skip(skip).limit(limit);
      populate.forEach(path => query.populate(path));
      if (req.query.includeAnswers === 'true') query.select('+correct_answer +explanation');
      const [data, total] = await Promise.all([query.lean(), Model.countDocuments(filter)]);
      return res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) { return res.status(500).json({ success: false, error: error.message }); }
  };
  const getOne = async (req, res) => {
    try {
      const query = mongoose.isValidObjectId(req.params.id) ? { _id: req.params.id } : { slug: req.params.id };
      let request = Model.findOne(query);
      populate.forEach(path => request.populate(path));
      if (req.query.includeAnswers === 'true') request = request.select('+correct_answer +explanation');
      const doc = await request.lean();
      if (!doc) return res.status(404).json({ success: false, error: 'Resource not found' });
      return res.json({ success: true, data: doc });
    } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
  };
  const update = async (req, res) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ success: false, error: 'Resource not found' });
      return res.json({ success: true, data: doc });
    } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
  };
  const remove = async (req, res) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ success: false, error: 'Resource not found' });
      return res.json({ success: true, message: 'Resource deleted', data: { id: doc._id } });
    } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
  };
  return { create, createMany, getAll, getOne, update, remove };
}
module.exports = { createResourceController };
