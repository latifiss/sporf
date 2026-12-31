const Statistics = require('../../../models/football/teams/statistics.model');

const allowedLeaderStats = ['goals', 'assists', 'ratings', 'appearances'];
const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;

const createStatistics = async (req, res) => {
  try { const doc = await Statistics.create(req.body); res.status(201).json(doc); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const updateStatistics = async (req, res) => {
  try {
    const doc = await Statistics.findOneAndUpdate({ team_id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: 'Team statistics not found' });
    res.json(doc);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getStatisticsByTeamId = async (req, res) => {
  try {
    const doc = await Statistics.findOne({ team_id: req.params.teamId }).populate('player_leaders.goals.player player_leaders.assists.player player_leaders.ratings.player player_leaders.appearances.player');
    if (!doc) return res.status(404).json({ error: 'Team statistics not found' });
    res.json(doc);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getAllStatistics = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const [statistics, total] = await Promise.all([Statistics.find().skip((page - 1) * limit).limit(limit), Statistics.countDocuments()]);
    res.json({ statistics, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getStatisticsSummary = async (req, res) => {
  try {
    const s = await Statistics.findOne({ team_id: req.params.teamId });
    if (!s) return res.status(404).json({ error: 'Team statistics not found' });
    const matches = number(s.matches || s.played), goals = number(s.goals), conceded = number(s.goals_against);
    res.json({ team_id: s.team_id, season_id: s.season_id, matches, record: { wins: s.wins, draws: s.draws, losses: s.losses }, goals, goalsAgainst: conceded, goalDifference: goals - conceded, goalsPerMatch: matches ? goals / matches : 0, points: s.points, pointsPerMatch: matches ? number(s.points) / matches : 0, cleanSheets: s.clean_sheets, possession: s.possession, shots: s.shots, shotsOnTarget: s.shots_on_target, shotAccuracy: number(s.shots) ? number(s.shots_on_target) / number(s.shots) * 100 : 0, playerLeaders: s.player_leaders });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getTopTeamsByStat = async (req, res) => {
  try {
    const { stat } = req.params, { limit = 10 } = req.query;
    const leader = allowedLeaderStats.includes(stat);
    const field = leader ? 'player_leaders.' + stat + '.value' : stat;
    const allowed = ['matches','played','wins','draws','losses','goals','goals_against','goal_difference','clean_sheets','points','points_per_match','possession','shots','shots_on_target','xg','assists','passes','pass_accuracy','tackles','interceptions','clearances','yellow_cards','red_cards'];
    if (!leader && !allowed.includes(stat)) return res.status(400).json({ error: 'Unsupported statistic', allowed: [...allowed, ...allowedLeaderStats] });
    const docs = await Statistics.find().sort({ [field]: -1 }).limit(Math.min(100, Math.max(1, Number(limit) || 10)));
    res.json(docs.map((d) => ({ team_id: d.team_id, season_id: d.season_id, stat, value: leader ? d.player_leaders[stat] : d[stat], playerLeaders: leader ? d.player_leaders[stat] : undefined })));
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getTeamComparison = async (req, res) => {
  try {
    const [a,b] = await Promise.all([Statistics.findOne({ team_id: req.params.teamId1 }), Statistics.findOne({ team_id: req.params.teamId2 })]);
    if (!a || !b) return res.status(404).json({ error: 'One or both teams not found' });
    const metrics = ['matches','wins','draws','losses','goals','goals_against','goal_difference','clean_sheets','points','possession','shots','shots_on_target','assists','passes','pass_accuracy','tackles','interceptions','clearances','yellow_cards','red_cards'];
    res.json({ team1: { team_id: a.team_id, season_id: a.season_id }, team2: { team_id: b.team_id, season_id: b.season_id }, metrics: Object.fromEntries(metrics.map((key) => [key, { team1: a[key], team2: b[key], difference: number(a[key]) - number(b[key]) }])) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getTeamStatsByCategory = async (req, res) => {
  try {
    const s = await Statistics.findOne({ team_id: req.params.teamId });
    if (!s) return res.status(404).json({ error: 'Team statistics not found' });
    const categories = { attacking: ['goals','goals_against','goal_difference','shots','shots_on_target','xg','assists','corners'], defending: ['goals_against','clean_sheets','tackles','interceptions','clearances'], passing: ['passes','pass_accuracy','possession'], discipline: ['fouls','yellow_cards','red_cards'], results: ['matches','played','wins','draws','losses','points','points_per_match'] };
    const category = req.query.category;
    if (!categories[category]) return res.status(400).json({ error: 'Invalid category', allowed: Object.keys(categories) });
    res.json(Object.fromEntries(categories[category].map((key) => [key, s[key]])));
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const deleteStatistics = async (req, res) => {
  try { const doc = await Statistics.findOneAndDelete({ team_id: req.params.id }); if (!doc) return res.status(404).json({ error: 'Team statistics not found' }); res.json({ message: 'Team statistics deleted successfully' }); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
module.exports = { createStatistics, updateStatistics, getStatisticsByTeamId, getAllStatistics, getStatisticsSummary, getTopTeamsByStat, getTeamComparison, getTeamStatsByCategory, deleteStatistics };
