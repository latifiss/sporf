const TopPlayer = require('../../../models/football/events/top-player.model');

const POTM_CATEGORY = 'player_of_the_match';

function respond(res, data, message, status = 200) {
  return res.status(status).json({ code: 1, data, message });
}

function fail(res, error, message = 'Unable to process top-player request') {
  console.error(message, error);
  return res.status(500).json({ code: 0, data: null, message });
}

function getPotmCategory(record) {
  return record?.categories?.find((category) => category.category === POTM_CATEGORY) || null;
}

function buildPotmCategory(body) {
  const player = (body.player && {
    ...body.player,
    competitor_id: body.player.competitor_id || body.competitor_id || null,
  }) || (body.player_id && {
    id: String(body.player_id),
    name: body.player_name || '',
    slug: body.player_slug || '',
    competitor_id: body.competitor_id || null,
  });

  if (!player?.id || !player?.name) throw new TypeError('player with id and name is required');

  const stats = [
    { key: 'goals', label: 'Goals', value: Number(body.goals || 0) },
    { key: 'assists', label: 'Assists', value: Number(body.assists || 0) },
  ];
  if (body.value !== undefined && body.value !== null) {
    stats.push({ key: 'rating', label: 'Rating', value: body.value });
  }

  return {
    category: POTM_CATEGORY,
    metric: 'recognition',
    label: 'Player of the Match',
    direction: 'desc',
    players: [{
      player,
      team_id: body.competitor_id ? String(body.competitor_id) : null,
      team_name: body.team_name || '',
      value: body.value ?? null,
      stats,
      metadata: body.metadata || {},
    }],
    metadata: body.metadata || {},
  };
}

async function getTopPlayersByMatchId(req, res) {
  try {
    const record = await TopPlayer.findOne({ match_id: req.params.match_id }).lean();
    if (!record) return res.status(404).json({ code: 0, data: null, message: 'Top-player statistics not found' });
    return respond(res, record, 'Top-player statistics retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching top-player statistics'); }
}

async function getTopPlayersByMatchIds(req, res) {
  try {
    const { match_ids } = req.body;
    if (!Array.isArray(match_ids)) return res.status(400).json({ code: 0, data: null, message: 'match_ids must be an array' });
    const records = await TopPlayer.find({ match_id: { $in: match_ids.map(String) } }).lean();
    return respond(res, records, 'Top-player statistics retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching top-player statistics'); }
}

async function upsertTopPlayers(req, res) {
  try {
    const { match_id, categories } = req.body;
    if (!match_id || !Array.isArray(categories)) {
      return res.status(400).json({ code: 0, data: null, message: 'match_id and categories array are required' });
    }
    const record = await TopPlayer.findOneAndUpdate(
      { match_id: String(match_id) },
      { $set: { ...req.body, match_id: String(match_id) } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return respond(res, record, 'Top-player statistics saved successfully');
  } catch (error) {
    if (error.name === 'ValidationError' || error instanceof TypeError) return res.status(400).json({ code: 0, data: null, message: error.message });
    return fail(res, error, 'Error saving top-player statistics');
  }
}

async function createTopPlayers(req, res) {
  try {
    const { match_id, categories } = req.body;
    if (!match_id || !Array.isArray(categories)) return res.status(400).json({ code: 0, data: null, message: 'match_id and categories array are required' });
    const existing = await TopPlayer.findOne({ match_id });
    if (existing) return res.status(409).json({ code: 0, data: null, message: 'Top-player statistics already exist for this match' });
    const record = await TopPlayer.create(req.body);
    return respond(res, record, 'Top-player statistics created successfully', 201);
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ code: 0, data: null, message: error.message });
    return fail(res, error, 'Error creating top-player statistics');
  }
}

async function updateTopPlayers(req, res) {
  try {
    const record = await TopPlayer.findOneAndUpdate(
      { match_id: req.params.match_id },
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!record) return res.status(404).json({ code: 0, data: null, message: 'Top-player statistics not found' });
    return respond(res, record, 'Top-player statistics updated successfully');
  } catch (error) { return fail(res, error, 'Error updating top-player statistics'); }
}

async function deleteTopPlayers(req, res) {
  try {
    const record = await TopPlayer.findOneAndDelete({ match_id: req.params.match_id });
    if (!record) return res.status(404).json({ code: 0, data: null, message: 'Top-player statistics not found' });
    return respond(res, null, 'Top-player statistics deleted successfully');
  } catch (error) { return fail(res, error, 'Error deleting top-player statistics'); }
}

async function getTopPerformers(req, res) {
  try {
    const { category, metric, competition_id, limit = 50 } = req.query;
    const filter = {};
    if (category) filter['categories.category'] = category;
    if (metric) filter['categories.metric'] = metric;
    if (competition_id) filter.competition_id = competition_id;
    const records = await TopPlayer.find(filter).sort({ event_date: -1 }).limit(Math.min(Number(limit) || 50, 200)).lean();
    return respond(res, records, 'Top performers retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching top performers'); }
}

async function getPlayerPerformances(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.players.player.id': String(req.params.player_id) }).sort({ event_date: -1 }).lean();
    return respond(res, records, 'Player performances retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching player performances'); }
}

async function bulkUpsertTopPlayers(req, res) {
  try {
    const { records } = req.body;
    if (!Array.isArray(records)) return res.status(400).json({ code: 0, data: null, message: 'records must be an array' });
    const operations = records.filter((record) => record.match_id && Array.isArray(record.categories)).map((record) => ({
      updateOne: {
        filter: { match_id: String(record.match_id) },
        update: { $set: { ...record, match_id: String(record.match_id) } },
        upsert: true,
      },
    }));
    const result = operations.length ? await TopPlayer.bulkWrite(operations, { ordered: false }) : null;
    return respond(res, { result, processed: operations.length, rejected: records.length - operations.length }, 'Top-player bulk upsert completed');
  } catch (error) { return fail(res, error, 'Error bulk-upserting top-player statistics'); }
}

async function getPlayerOfTheMatchByMatchId(req, res) {
  try {
    const record = await TopPlayer.findOne({ match_id: req.params.match_id }).lean();
    const category = getPotmCategory(record);
    if (!category) return res.status(404).json({ code: 0, data: null, message: 'Player of the Match not found' });
    return respond(res, category, 'Player of the Match retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Player of the Match'); }
}

async function getPlayersOfTheMatchByMatchIds(req, res) {
  try {
    const { match_ids } = req.body;
    if (!Array.isArray(match_ids)) return res.status(400).json({ code: 0, data: null, message: 'match_ids must be an array' });
    const records = await TopPlayer.find({ match_id: { $in: match_ids.map(String) }, 'categories.category': POTM_CATEGORY }).lean();
    return respond(res, records.map((record) => ({ match_id: record.match_id, ...getPotmCategory(record) })), 'Players of the Match retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Players of the Match'); }
}

async function savePotm(req, res, isCreate = false) {
  try {
    const { match_id } = req.body;
    if (!match_id) return res.status(400).json({ code: 0, data: null, message: 'match_id is required' });
    const category = buildPotmCategory(req.body);
    let record = await TopPlayer.findOne({ match_id: String(match_id) });
    if (isCreate && getPotmCategory(record)) return res.status(409).json({ code: 0, data: null, message: 'Player of the Match already exists for this event' });
    if (!record) record = new TopPlayer({ match_id: String(match_id), categories: [] });
    const index = record.categories.findIndex((item) => item.category === POTM_CATEGORY);
    if (index >= 0) record.categories[index] = category;
    else record.categories.push(category);
    await record.save();
    return respond(res, category, 'Player of the Match saved successfully', isCreate ? 201 : 200);
  } catch (error) {
    if (error.name === 'ValidationError' || error instanceof TypeError) return res.status(400).json({ code: 0, data: null, message: error.message });
    return fail(res, error, 'Error saving Player of the Match');
  }
}

async function upsertPlayerOfTheMatch(req, res) { return savePotm(req, res, false); }
async function createPlayerOfTheMatch(req, res) { return savePotm(req, res, true); }

async function updatePlayerOfTheMatch(req, res) {
  try {
    const record = await TopPlayer.findOne({ match_id: req.params.match_id });
    if (!record || !getPotmCategory(record)) return res.status(404).json({ code: 0, data: null, message: 'Player of the Match not found' });
    const category = buildPotmCategory({ ...req.body, match_id: req.params.match_id });
    const index = record.categories.findIndex((item) => item.category === POTM_CATEGORY);
    record.categories[index] = category;
    await record.save();
    return respond(res, category, 'Player of the Match updated successfully');
  } catch (error) { return fail(res, error, 'Error updating Player of the Match'); }
}

async function deletePlayerOfTheMatch(req, res) {
  try {
    const record = await TopPlayer.findOne({ match_id: req.params.match_id });
    if (!record || !getPotmCategory(record)) return res.status(404).json({ code: 0, data: null, message: 'Player of the Match not found' });
    record.categories = record.categories.filter((item) => item.category !== POTM_CATEGORY);
    await record.save();
    return respond(res, null, 'Player of the Match deleted successfully');
  } catch (error) { return fail(res, error, 'Error deleting Player of the Match'); }
}

async function getPlayerOfTheMatchByPlayerId(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY, 'categories.players.player.id': String(req.params.player_id) }).sort({ event_date: -1 }).lean();
    return respond(res, records, 'Player of the Match records retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Player of the Match by player'); }
}

async function getPlayerOfTheMatchStats(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY, 'categories.players.player.id': String(req.params.player_id) }).select('match_id event_date categories').lean();
    return respond(res, records, 'Player of the Match statistics retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Player of the Match statistics'); }
}

async function getTopPlayersOfTheMatch(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY }).sort({ event_date: -1 }).limit(Math.min(Number(req.query.limit) || 20, 100)).lean();
    return respond(res, records.map((record) => ({ match_id: record.match_id, ...getPotmCategory(record) })), 'Top Players of the Match retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching top Players of the Match'); }
}

async function getPlayerOfTheMatchByCompetitorId(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY, $or: [
      { 'categories.players.team_id': String(req.params.competitor_id) },
      { 'categories.players.player.competitor_id': String(req.params.competitor_id) },
    ] }).sort({ event_date: -1 }).lean();
    return respond(res, records, 'Player of the Match records retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Player of the Match by competitor'); }
}

async function getRecentPlayersOfTheMatch(req, res) {
  try {
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY }).sort({ event_date: -1 }).limit(Math.min(Number(req.query.limit) || 20, 100)).lean();
    return respond(res, records, 'Recent Players of the Match retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching recent Players of the Match'); }
}

async function getPlayersOfTheMatchByDateRange(req, res) {
  try {
    const start = new Date(req.params.startDate);
    const end = new Date(req.params.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return res.status(400).json({ code: 0, data: null, message: 'A valid start and end date range is required' });
    const records = await TopPlayer.find({ 'categories.category': POTM_CATEGORY, event_date: { $gte: start, $lte: end } }).sort({ event_date: -1 }).lean();
    return respond(res, records, 'Players of the Match retrieved successfully');
  } catch (error) { return fail(res, error, 'Error fetching Players of the Match by date range'); }
}

async function searchPlayersOfTheMatch(req, res) {
  try {
    const { player, team, minRating, limit = 50 } = req.query;
    const filter = { 'categories.category': POTM_CATEGORY };
    if (player) filter['categories.players.player.name'] = { $regex: String(player), $options: 'i' };
    if (team) filter['categories.players.team_name'] = { $regex: String(team), $options: 'i' };
    const records = await TopPlayer.find(filter).sort({ event_date: -1 }).limit(Math.min(Number(limit) || 50, 200)).lean();
    const filtered = minRating
      ? records.filter((record) => getPotmCategory(record)?.players?.some((entry) => Number(entry.value) >= Number(minRating)))
      : records;
    return respond(res, filtered, 'Player of the Match search completed');
  } catch (error) { return fail(res, error, 'Error searching Players of the Match'); }
}

async function bulkUpsertPlayersOfTheMatch(req, res) {
  try {
    const { records } = req.body;
    if (!Array.isArray(records)) return res.status(400).json({ code: 0, data: null, message: 'records must be an array' });

    const results = [];
    const errors = [];
    for (const item of records) {
      try {
        if (!item.match_id) throw new TypeError('match_id is required');
        const category = buildPotmCategory(item);
        let record = await TopPlayer.findOne({ match_id: String(item.match_id) });
        if (!record) record = new TopPlayer({ match_id: String(item.match_id), categories: [] });
        const index = record.categories.findIndex((entry) => entry.category === POTM_CATEGORY);
        if (index >= 0) record.categories[index] = category;
        else record.categories.push(category);
        await record.save();
        results.push({ match_id: String(item.match_id), success: true });
      } catch (error) {
        errors.push({ match_id: item?.match_id || null, error: error.message });
      }
    }

    return respond(res, {
      processed: results.length,
      failed: errors.length,
      results,
      errors,
    }, 'Player of the Match bulk upsert completed');
  } catch (error) { return fail(res, error, 'Error bulk-upserting Players of the Match'); }
}

module.exports = {
  getTopPlayersByMatchId,
  getTopPlayersByMatchIds,
  upsertTopPlayers,
  createTopPlayers,
  updateTopPlayers,
  deleteTopPlayers,
  getTopPerformers,
  getPlayerPerformances,
  bulkUpsertTopPlayers,
  getPlayerOfTheMatchByMatchId,
  getPlayersOfTheMatchByMatchIds,
  upsertPlayerOfTheMatch,
  createPlayerOfTheMatch,
  updatePlayerOfTheMatch,
  deletePlayerOfTheMatch,
  getPlayerOfTheMatchByPlayerId,
  getPlayerOfTheMatchStats,
  getTopPlayersOfTheMatch,
  getPlayerOfTheMatchByCompetitorId,
  getRecentPlayersOfTheMatch,
  getPlayersOfTheMatchByDateRange,
  searchPlayersOfTheMatch,
  bulkUpsertPlayersOfTheMatch,
};
