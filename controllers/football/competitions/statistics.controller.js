const CompetitionStatistics = require('../../../models/football/competitions/statistics.model');

const createOrUpdateStatistics = async (req, res) => {
  try {
    const payload = req.body;
    const required = ['competition_id', 'competition_name', 'season', 'scope', 'category', 'metric'];
    const missing = required.filter(key => payload[key] === undefined || payload[key] === null || payload[key] === '');
    if (missing.length) return res.status(400).json({ error: 'Missing required fields', fields: missing });
    const item = await CompetitionStatistics.findOneAndUpdate(
      { competition_id: payload.competition_id, season: payload.season, scope: payload.scope, category: payload.category, metric: payload.metric },
      { $set: payload }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.json({ success: true, data: item });
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const batchUpsertStatistics = async (req, res) => {
  try {
    if (!Array.isArray(req.body.statistics)) return res.status(400).json({ error: 'statistics must be an array' });
    const results = await Promise.all(req.body.statistics.map(async item => {
      const filter = { competition_id: item.competition_id, season: item.season, scope: item.scope, category: item.category, metric: item.metric };
      return CompetitionStatistics.findOneAndUpdate(filter, { $set: item }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
    }));
    return res.json({ success: true, count: results.length, data: results });
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const getStatistics = async (req, res) => {
  try {
    const filter = {};
    if (req.query.competition_id) filter.competition_id = Number(req.query.competition_id);
    for (const key of ['season', 'season_id', 'scope', 'category', 'metric']) if (req.query[key]) filter[key] = req.query[key];
    const items = await CompetitionStatistics.find(filter).sort({ category: 1, metric: 1 });
    return res.json({ count: items.length, data: items });
  } catch (error) { return res.status(500).json({ error: error.message }); }
};
const getCompetitionStatistics = async (req, res) => {
  try {
    const filter = { competition_id: Number(req.params.competitionId) };
    if (req.params.season) filter.season = req.params.season;
    if (req.query.scope) filter.scope = req.query.scope;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.metric) filter.metric = req.query.metric;
    const items = await CompetitionStatistics.find(filter).sort({ scope: 1, category: 1, metric: 1 });
    return res.json({ count: items.length, data: items });
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const getRanking = async (req, res) => {
  try {
    const item = await CompetitionStatistics.findOne({ competition_id: Number(req.params.competitionId), season: req.params.season, scope: req.params.scope, category: req.params.category, metric: req.params.metric });
    if (!item) return res.status(404).json({ error: 'Competition statistics not found' });
    return res.json(item);
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const deleteStatistics = async (req, res) => {
  try { const item = await CompetitionStatistics.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ error: 'Statistics not found' }); return res.json({ success: true }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
module.exports = { createOrUpdateStatistics, batchUpsertStatistics, getStatistics, getCompetitionStatistics, getRanking, deleteStatistics };
