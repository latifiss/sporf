const Match = require('../../../models/football/players/matches.model');

const hasOwn = (object, key) => !!object && Object.prototype.hasOwnProperty.call(object, key);
const isPlayed = (record, event) => {
  const id = String(event.id);
  const team = record.playedForTeamMap && record.playedForTeamMap[id];
  const incident = record.incidentsMap && record.incidentsMap[id];
  return team !== undefined && team !== null && team !== false || !!incident && Number(incident.minutesPlayed || incident.minutes_played || 0) > 0;
};
const playerMatches = (record) => (record.events || []).filter((event) => isPlayed(record, event));
const pageSlice = (items, query) => {
  const page = Math.max(1, Number(query.page) || 1), limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return { items: items.slice((page - 1) * limit, page * limit), page, limit, total: items.length, totalPages: Math.ceil(items.length / limit) };
};
const createMatch = async (req, res) => {
  try { const match = await Match.create(req.body); res.status(201).json(match); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const updateMatch = async (req, res) => {
  try { const match = await Match.findOneAndUpdate({ player_id: String(req.params.id) }, req.body, { new: true, runValidators: true }); if (!match) return res.status(404).json({ error: 'Player match history not found' }); res.json(match); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
const getMatchesByPlayerId = async (req, res) => {
  try {
    const record = await Match.findOne({ player_id: String(req.params.playerId) });
    if (!record) return res.status(404).json({ error: 'Player match history not found' });
    let events = playerMatches(record);
    if (req.query.tournament) events = events.filter((e) => e.tournament && String(e.tournament.name).toLowerCase().includes(String(req.query.tournament).toLowerCase()));
    if (req.query.seasonId) events = events.filter((e) => String(e.seasonId) === String(req.query.seasonId));
    if (req.query.teamId) events = events.filter((e) => String(record.playedForTeamMap && record.playedForTeamMap[e.id]) === String(req.query.teamId));
    if (req.query.from) events = events.filter((e) => e.startTimestamp >= Number(req.query.from));
    if (req.query.to) events = events.filter((e) => e.startTimestamp <= Number(req.query.to));
    events.sort((a,b) => Number(b.startTimestamp || 0) - Number(a.startTimestamp || 0));
    const result = pageSlice(events, req.query);
    res.json({ player_id: record.player_id, ...result, matches: result.items });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getAllMatches = async (req, res) => {
  try {
    const { page, limit } = pageSlice([], req.query);
    const [records, total] = await Promise.all([Match.find().skip((page - 1) * limit).limit(limit), Match.countDocuments()]);
    res.json({ records, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getMatchStatsSummary = async (req, res) => {
  try {
    const record = await Match.findOne({ player_id: String(req.params.playerId) });
    if (!record) return res.status(404).json({ error: 'Player match history not found' });
    const events = playerMatches(record);
    const summary = { player_id: record.player_id, matchesPlayed: events.length, matchesOnBench: (record.events || []).filter((e) => !isPlayed(record,e) && hasOwn(record.onBenchMap, String(e.id)) && record.onBenchMap[String(e.id)]).length, totalMinutes: 0, averageRating: 0, wins: 0, draws: 0, losses: 0, byTournament: {}, byYear: {} };
    let ratings = 0, ratedMatches = 0;
    events.forEach((event) => {
      const id = String(event.id), incident = record.incidentsMap && record.incidentsMap[id] || {};
      const stat = record.statisticsMap && record.statisticsMap[id] || {};
      const minutes = Number(incident.minutesPlayed || incident.minutes_played || stat.minutesPlayed || 0);
      summary.totalMinutes += minutes;
      const rating = Number(stat.rating || stat.averageRating || 0);
      if (rating > 0) { ratings += rating; ratedMatches++; }
      const teamId = record.playedForTeamMap && String(record.playedForTeamMap[id]);
      const winner = Number(event.winnerCode);
      if (winner === 3) summary.draws++;
      else if (teamId && (winner === 1 || winner === 2)) {
        const playerWon = winner === 1 && teamId === String(event.homeTeam && event.homeTeam.id) || winner === 2 && teamId === String(event.awayTeam && event.awayTeam.id);
        if (playerWon) summary.wins++;
        else summary.losses++;
      }
      const tournament = event.tournament && event.tournament.name || 'Unknown';
      const year = event.startTimestamp ? String(new Date(event.startTimestamp * 1000).getUTCFullYear()) : 'Unknown';
      if (!summary.byTournament[tournament]) summary.byTournament[tournament] = { matches: 0, wins: 0, draws: 0, losses: 0 };
      if (!summary.byYear[year]) summary.byYear[year] = { matches: 0 };
      summary.byTournament[tournament].matches++;
      summary.byYear[year].matches++;
      if (winner === 3) summary.byTournament[tournament].draws++;
      else if (teamId && (winner === 1 || winner === 2)) {
        const playerWon = winner === 1 && teamId === String(event.homeTeam && event.homeTeam.id) || winner === 2 && teamId === String(event.awayTeam && event.awayTeam.id);
        if (playerWon) summary.byTournament[tournament].wins++;
        else summary.byTournament[tournament].losses++;
      }
    });
    summary.averageRating = ratedMatches ? ratings / ratedMatches : 0;
    res.json(summary);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getMatchesByTournament = async (req, res) => {
  try {
    const record = await Match.findOne({ player_id: String(req.params.playerId) });
    if (!record) return res.status(404).json({ error: 'Player match history not found' });
    const matches = playerMatches(record).filter((e) => e.tournament && String(e.tournament.name).toLowerCase() === String(req.params.tournamentName).toLowerCase());
    res.json(matches);
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getMatchesByTeam = async (req, res) => {
  try {
    const record = await Match.findOne({ player_id: String(req.params.playerId) });
    if (!record) return res.status(404).json({ error: 'Player match history not found' });
    res.json(playerMatches(record).filter((e) => String(record.playedForTeamMap && record.playedForTeamMap[e.id]) === String(req.params.teamId)));
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const getRecentMatches = async (req, res) => {
  try {
    const record = await Match.findOne({ player_id: String(req.params.playerId) });
    if (!record) return res.status(404).json({ error: 'Player match history not found' });
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    res.json(playerMatches(record).sort((a,b) => Number(b.startTimestamp || 0) - Number(a.startTimestamp || 0)).slice(0, limit));
  } catch (error) { res.status(400).json({ error: error.message }); }
};
const deleteMatch = async (req, res) => {
  try { const record = await Match.findOneAndDelete({ player_id: String(req.params.id) }); if (!record) return res.status(404).json({ error: 'Player match history not found' }); res.json({ message: 'Player match history deleted successfully' }); }
  catch (error) { res.status(400).json({ error: error.message }); }
};
module.exports = { createMatch, updateMatch, getMatchesByPlayerId, getAllMatches, getMatchStatsSummary, getMatchesByTournament, getMatchesByTeam, getRecentMatches, deleteMatch };
