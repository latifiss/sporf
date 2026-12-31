const Career = require('../../../models/football/players/career.model');

const findCareer = (playerId) => Career.findOne({ player_id: String(playerId) });
const createCareer = async (req, res) => {
  try { const career = await Career.create(req.body); res.status(201).json(career); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const updateCareer = async (req, res) => {
  try {
    const career = await Career.findOneAndUpdate({ player_id: String(req.params.id) }, req.body, { new: true, runValidators: true });
    if (!career) return res.status(404).json({ error: 'Career not found' });
    res.json(career);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareerByPlayerId = async (req, res) => {
  try { const career = await findCareer(req.params.playerId); if (!career) return res.status(404).json({ error: 'Career not found' }); res.json(career); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const getAllCareers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const [careers, total] = await Promise.all([Career.find().skip((page - 1) * limit).limit(limit), Career.countDocuments()]);
    res.json({ careers, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareersByTeam = async (req, res) => {
  try { const careers = await Career.find({ 'data.team_name': { $regex: req.params.teamName, $options: 'i' } }); res.json(careers); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareersByYear = async (req, res) => {
  try { const careers = await Career.find({ 'data.year': String(req.params.year) }); res.json(careers); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareersBySeason = async (req, res) => {
  try { const careers = await Career.find({ 'data.season': String(req.params.season) }); res.json(careers); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareerByPlayerYear = async (req, res) => {
  try {
    const career = await findCareer(req.params.playerId);
    if (!career) return res.status(404).json({ error: 'Career not found' });
    const entries = career.data.filter((entry) => String(entry.year) === String(req.params.year));
    if (!entries.length) return res.status(404).json({ error: 'No career entries found for this year' });
    res.json({ player_id: career.player_id, year: req.params.year, entries });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareerByPlayerTeam = async (req, res) => {
  try {
    const career = await findCareer(req.params.playerId);
    if (!career) return res.status(404).json({ error: 'Career not found' });
    const entries = career.data.filter((entry) => String(entry.team_name || '').toLowerCase() === String(req.params.teamName).toLowerCase());
    if (!entries.length) return res.status(404).json({ error: 'No career entries found for this team' });
    res.json({ player_id: career.player_id, team: req.params.teamName, entries });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareerByPlayerSeason = async (req, res) => {
  try {
    const career = await findCareer(req.params.playerId);
    if (!career) return res.status(404).json({ error: 'Career not found' });
    const entries = career.data.filter((entry) => String(entry.season) === String(req.params.season));
    if (!entries.length) return res.status(404).json({ error: 'No career entries found for this season' });
    res.json({ player_id: career.player_id, season: req.params.season, entries });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getCareerStatsSummary = async (req, res) => {
  try {
    const career = await findCareer(req.params.playerId);
    if (!career) return res.status(404).json({ error: 'Career not found' });
    const summary = { seasons: career.data.length, totalGames: 0, totalMinutes: 0, totalGoals: 0, totalAssists: 0, totalYellowCards: 0, totalRedCards: 0, teams: [], competitions: [], years: [] };
    career.data.forEach((entry) => {
      summary.totalGames += Number(entry.games_played) || 0;
      summary.totalMinutes += Number(entry.minutes_played) || 0;
      summary.totalGoals += Number(entry.goals) || 0;
      summary.totalAssists += Number(entry.assists) || 0;
      summary.totalYellowCards += Number(entry.yellow_cards) || 0;
      summary.totalRedCards += Number(entry.red_cards) || 0;
      if (entry.team_name && !summary.teams.includes(entry.team_name)) summary.teams.push(entry.team_name);
      if (entry.year && !summary.years.includes(entry.year)) summary.years.push(entry.year);
      (entry.competitions || []).forEach((competition) => { if (competition.name && !summary.competitions.includes(competition.name)) summary.competitions.push(competition.name); });
    });
    res.json(summary);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const deleteCareer = async (req, res) => {
  try { const career = await Career.findOneAndDelete({ player_id: String(req.params.id) }); if (!career) return res.status(404).json({ error: 'Career not found' }); res.json({ message: 'Career deleted successfully' }); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
module.exports = { createCareer, updateCareer, getCareerByPlayerId, getAllCareers, getCareersByTeam, getCareersByYear, getCareersBySeason, getCareerByPlayerYear, getCareerByPlayerTeam, getCareerByPlayerSeason, getCareerStatsSummary, deleteCareer };
