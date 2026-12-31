const PlayerPerformance = require('../../../models/football/players/performance.model');

const pageOptions = (query) => ({
  page: Math.max(1, Number(query.page) || 1),
  limit: Math.min(100, Math.max(1, Number(query.limit) || 20)),
});
const numericId = (value) => String(value);

const createPlayerStats = async (req, res) => {
  try { const stats = await PlayerPerformance.create(req.body); res.status(201).json(stats); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const createMultiplePlayerStats = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Request body must be an array' });
    const stats = await PlayerPerformance.insertMany(req.body, { ordered: false });
    res.status(201).json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const updatePlayerStats = async (req, res) => {
  try {
    const stats = await PlayerPerformance.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!stats) return res.status(404).json({ error: 'Player performance record not found' });
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const deletePlayerStats = async (req, res) => {
  try {
    const stats = await PlayerPerformance.findByIdAndDelete(req.params.id);
    if (!stats) return res.status(404).json({ error: 'Player performance record not found' });
    res.json({ message: 'Player performance record deleted' });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getSinglePlayerStats = async (req, res) => {
  try {
    const stats = await PlayerPerformance.findById(req.params.id);
    if (!stats) return res.status(404).json({ error: 'Player performance record not found' });
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getPlayerStatsByPlayerId = async (req, res) => {
  try {
    const query = { player_id: numericId(req.params.playerId) };
    if (req.query.scope) query.scope = req.query.scope;
    if (req.query.season) query.season = req.query.season;
    if (req.query.competitionId) query.competition_id = numericId(req.query.competitionId);
    const stats = await PlayerPerformance.find(query).sort({ season: -1, competition_name: 1 });
    res.json({ player_id: query.player_id, total: stats.length, statistics: stats });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getPlayerStatsByTeam = async (req, res) => {
  try {
    const query = { team_id: numericId(req.params.teamId), scope: 'club' };
    if (req.query.season) query.season = req.query.season;
    const stats = await PlayerPerformance.find(query).sort({ goals: -1, assists: -1 });
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getPlayerStatsByCompetition = async (req, res) => {
  try {
    const query = { competition_id: numericId(req.params.competitionId) };
    if (req.query.season) query.season = req.query.season;
    if (req.query.scope) query.scope = req.query.scope;
    const sortBy = ['goals','assists','average_rating','minutes_played','appearances','clean_sheets'].includes(req.query.sortBy) ? req.query.sortBy : 'goals';
    const stats = await PlayerPerformance.find(query).sort({ [sortBy]: -1 });
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getPlayerStatsBySeason = async (req, res) => {
  try {
    const stats = await PlayerPerformance.find({ season: req.params.season, ...(req.query.scope ? { scope: req.query.scope } : {}) }).sort({ goals: -1, assists: -1 });
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const searchPlayerStats = async (req, res) => {
  try {
    const term = String(req.params.query || '').trim();
    const stats = await PlayerPerformance.find({ $or: ['player_name','team_name','national_team_name','competition_name'].map((field) => ({ [field]: { $regex: term, $options: 'i' } })) }).limit(Math.min(100, Number(req.query.limit) || 20));
    res.json(stats);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getTopPlayers = async (req, res) => {
  try {
    const { stat = 'goals', competitionId, season, scope = 'club', limit = 20 } = req.query;
    const allowed = ['goals','assists','average_rating','minutes_played','appearances','clean_sheets','shots','key_passes'];
    if (!allowed.includes(stat)) return res.status(400).json({ error: 'Unsupported ranking statistic', allowed });
    const query = { scope };
    if (competitionId) query.competition_id = numericId(competitionId);
    if (season) query.season = season;
    const results = await PlayerPerformance.find(query).sort({ [stat]: -1, appearances: -1 }).limit(Math.min(100, Math.max(1, Number(limit) || 20)));
    res.json(results);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCombinedStats = async (req, res) => {
  try {
    const query = { scope: req.query.scope || 'club' };
    if (req.query.competitionId) query.competition_id = numericId(req.query.competitionId);
    if (req.query.season) query.season = req.query.season;
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const [scorers, assists, ratings, cleanSheets] = await Promise.all([
      PlayerPerformance.find(query).sort({ goals: -1 }).limit(limit),
      PlayerPerformance.find(query).sort({ assists: -1 }).limit(limit),
      PlayerPerformance.find(query).sort({ average_rating: -1 }).limit(limit),
      PlayerPerformance.find({ ...query, position: { $in: ['Goalkeeper','GK','Goalkeepers'] } }).sort({ clean_sheets: -1 }).limit(limit),
    ]);
    res.json({ top_scorers: scorers, top_assists: assists, top_ratings: ratings, clean_sheets: cleanSheets });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const bulkUpdatePlayerStats = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Request body must be an array' });
    const operations = req.body.map((record) => {
      if (!record.player_id) throw new Error('Every record requires player_id');
      const filter = { player_id: String(record.player_id), scope: record.scope || 'club', competition_id: record.competition_id == null ? null : String(record.competition_id), season: record.season || null };
      return { updateOne: { filter, update: { $set: record }, upsert: true } };
    });
    const result = await PlayerPerformance.bulkWrite(operations, { ordered: false });
    res.json(result);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
module.exports = { createPlayerStats, createMultiplePlayerStats, updatePlayerStats, deletePlayerStats, getSinglePlayerStats, getPlayerStatsByPlayerId, getPlayerStatsByTeam, getPlayerStatsByCompetition, getPlayerStatsBySeason, searchPlayerStats, getTopPlayers, getCombinedStats, bulkUpdatePlayerStats };
