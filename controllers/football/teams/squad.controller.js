const Squad = require('../../../models/football/teams/squad.model');
const Player = require('../../../models/football/players/player.model');

const createSquad = async (req, res) => {
  try {
    const squad = await Squad.create(req.body);
    res.status(201).json(await squad.populate('players'));
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const updateSquad = async (req, res) => {
  try {
    const squad = await Squad.findOneAndUpdate({ team_id: req.params.id }, req.body, { new: true, runValidators: true }).populate('players');
    if (!squad) return res.status(404).json({ error: 'Squad not found' });
    res.json(squad);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getSquadByTeamId = async (req, res) => {
  try {
    const squad = await Squad.findOne({ team_id: req.params.teamId }).populate('players');
    const players = squad ? squad.players : await Player.find({ 'team.id': String(req.params.teamId) }).sort({ jersey_number: 1 });
    if (!players.length) return res.status(404).json({ error: 'Squad not found' });
    res.json({ team_id: Number(req.params.teamId), players, total: players.length, source: squad ? 'squad' : 'player_records' });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getAllSquads = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const [squads, total] = await Promise.all([Squad.find().populate('players').skip((page - 1) * limit).limit(limit), Squad.countDocuments()]);
    res.json({ squads, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getSquadSummary = async (req, res) => {
  try {
    const squad = await Squad.findOne({ team_id: req.params.teamId }).populate('players');
    const squadPlayers = squad ? squad.players : await Player.find({ 'team.id': String(req.params.teamId) }).sort({ jersey_number: 1 });
    const players = squadPlayers.filter(Boolean), totalMarketValue = players.reduce((sum, p) => sum + (p.proposedMarketValue || 0), 0);
    const ages = players.map((p) => p.dateOfBirthTimestamp ? Math.floor((Date.now() / 1000 - p.dateOfBirthTimestamp) / 31557600) : null).filter(Number.isFinite);
    res.json({ team_id: Number(req.params.teamId), totalPlayers: players.length, totalMarketValue, averageAge: ages.length ? ages.reduce((a,b)=>a+b,0)/ages.length : null, positions: players.reduce((a,p)=>{ const k=p.positionKey || p.position || 'Unknown'; a[k]=(a[k]||0)+1; return a; }, {}), players });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getPlayersByPosition = async (req, res) => {
  try {
    const players = await Player.find({ 'team.id': String(req.params.teamId), position: { $regex: '^' + req.params.position + '$', $options: 'i' } }).sort({ jersey_number: 1 });
    res.json(players);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getTopScorers = async (req, res) => res.status(410).json({ error: 'Player performance leaders are served by team statistics; use /api/team/statistics/team/:teamId.' });
const getMostValuablePlayers = async (req, res) => {
  try { const players = await Player.find({ 'team.id': String(req.params.teamId) }).sort({ proposedMarketValue: -1 }).limit(10); res.json(players); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const deleteSquad = async (req, res) => {
  try { const squad = await Squad.findOneAndDelete({ team_id: req.params.id }); if (!squad) return res.status(404).json({ error: 'Squad not found' }); res.json({ message: 'Squad deleted successfully' }); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
module.exports = { createSquad, updateSquad, getSquadByTeamId, getAllSquads, getSquadSummary, getPlayersByPosition, getTopScorers, getMostValuablePlayers, deleteSquad };
