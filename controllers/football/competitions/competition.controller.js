const Competition = require('../../../models/football/competitions/competition.model');

const createCompetition = async (req, res) => {
  try { const item = await Competition.create(req.body); return res.status(201).json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const updateCompetition = async (req, res) => {
  try {
    const item = await Competition.findOneAndUpdate({ competition_id: Number(req.params.id) }, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ error: 'Competition not found' });
    return res.json(item);
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const getSingleCompetition = async (req, res) => {
  try {
    const filter = /^\d+$/.test(req.params.id) ? { competition_id: Number(req.params.id) } : { slug: req.params.id };
    const item = await Competition.findOne(filter);
    if (!item) return res.status(404).json({ error: 'Competition not found' });
    return res.json(item);
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const getAllCompetitions = async (req, res) => {
  try {
    const filter = {};
    if (req.query.country) filter.country_name = req.query.country;
    if (req.query.sport) filter.sport_slug = req.query.sport;
    if (req.query.format) filter.format = req.query.format;
    const items = await Competition.find(filter).sort({ name: 1 });
    return res.json({ count: items.length, data: items });
  } catch (error) { return res.status(500).json({ error: error.message }); }
};
const getCompetitionsByCountry = async (req, res) => {
  try { const items = await Competition.find({ country_name: new RegExp('^' + req.params.country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') }); return res.json(items); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getCompetitionsBySport = async (req, res) => {
  try { const items = await Competition.find({ sport_slug: new RegExp('^' + req.params.sport + '$', 'i') }); return res.json(items); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const searchCompetition = async (req, res) => {
  try {
    const term = req.params.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const items = await Competition.find({ $or: ['name', 'full_name', 'country_name', 'competition_type'].map(key => ({ [key]: { $regex: term, $options: 'i' } })) }).limit(50);
    return res.json({ count: items.length, data: items });
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
module.exports = { createCompetition, updateCompetition, getSingleCompetition, getAllCompetitions, getCompetitionsByCountry, getCompetitionsBySport, searchCompetition };
