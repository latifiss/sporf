const PlayerStats = require('../../models/football/players/performance.model');

const createPlayerStats = async (req, res) => {
  try {
    const stats = new PlayerStats(req.body);
    await stats.save();
    res.status(201).json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultiplePlayerStats = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of player stats' });
    }
    const stats = await PlayerStats.insertMany(req.body, { ordered: false });
    res.status(201).json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updatePlayerStats = async (req, res) => {
  try {
    const { id } = req.params;
    const stats = await PlayerStats.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!stats) {
      return res.status(404).json({ error: 'Player stats not found' });
    }
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deletePlayerStats = async (req, res) => {
  try {
    const { id } = req.params;
    const stats = await PlayerStats.findByIdAndDelete(id);
    if (!stats) {
      return res.status(404).json({ error: 'Player stats not found' });
    }
    res.json({ message: 'Player stats deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSinglePlayerStats = async (req, res) => {
  try {
    const { id } = req.params;
    const stats = await PlayerStats.findById(id);
    if (!stats) {
      return res.status(404).json({ error: 'Player stats not found' });
    }
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopScorers = async (req, res) => {
  try {
    const { competitionId, season, limit = 20 } = req.query;

    const query = {};
    if (competitionId) query.competition_id = parseInt(competitionId);
    if (season) query.season = season;

    const topScorers = await PlayerStats.find(query)
      .sort({ goals: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name goals matches_played assists player_image position nationality'
      );

    res.json(topScorers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopScorersByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { season, limit = 20 } = req.query;

    const query = { competition_id: parseInt(competitionId) };
    if (season) query.season = season;

    const topScorers = await PlayerStats.find(query)
      .sort({ goals: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name goals matches_played assists player_image position nationality'
      );

    res.json(topScorers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopAssists = async (req, res) => {
  try {
    const { competitionId, season, limit = 20 } = req.query;

    const query = {};
    if (competitionId) query.competition_id = parseInt(competitionId);
    if (season) query.season = season;

    const topAssists = await PlayerStats.find(query)
      .sort({ assists: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name assists matches_played goals player_image position nationality'
      );

    res.json(topAssists);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopAssistsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { season, limit = 20 } = req.query;

    const query = { competition_id: parseInt(competitionId) };
    if (season) query.season = season;

    const topAssists = await PlayerStats.find(query)
      .sort({ assists: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name assists matches_played goals player_image position nationality'
      );

    res.json(topAssists);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCleanSheets = async (req, res) => {
  try {
    const { competitionId, season, limit = 20 } = req.query;

    const query = { position: { $in: ['Goalkeeper', 'GK', 'Goalkeepers'] } };
    if (competitionId) query.competition_id = parseInt(competitionId);
    if (season) query.season = season;

    const cleanSheets = await PlayerStats.find(query)
      .sort({ clean_sheets: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name clean_sheets matches_played goals_conceded player_image position nationality'
      );

    res.json(cleanSheets);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCleanSheetsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { season, limit = 20 } = req.query;

    const query = {
      competition_id: parseInt(competitionId),
      position: { $in: ['Goalkeeper', 'GK', 'Goalkeepers'] },
    };
    if (season) query.season = season;

    const cleanSheets = await PlayerStats.find(query)
      .sort({ clean_sheets: -1, matches_played: 1 })
      .limit(parseInt(limit))
      .select(
        'player_name team_name clean_sheets matches_played goals_conceded player_image position nationality'
      );

    res.json(cleanSheets);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayerStatsByPlayerId = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { season } = req.query;

    const query = { player_id: parseInt(playerId) };
    if (season) query.season = season;

    const stats = await PlayerStats.find(query);
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayerStatsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { season, sortBy = 'goals' } = req.query;

    const query = { team_id: parseInt(teamId) };
    if (season) query.season = season;

    const sortField =
      sortBy === 'assists'
        ? { assists: -1 }
        : sortBy === 'clean_sheets'
        ? { clean_sheets: -1 }
        : { goals: -1 };

    const stats = await PlayerStats.find(query).sort(sortField);
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayerStatsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { season, sortBy = 'goals' } = req.query;

    const query = { competition_id: parseInt(competitionId) };
    if (season) query.season = season;

    const sortField =
      sortBy === 'assists'
        ? { assists: -1 }
        : sortBy === 'clean_sheets'
        ? { clean_sheets: -1 }
        : { goals: -1 };

    const stats = await PlayerStats.find(query).sort(sortField);
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayerStatsBySeason = async (req, res) => {
  try {
    const { season } = req.params;
    const { limit = 50 } = req.query;

    const stats = await PlayerStats.find({ season })
      .sort({ goals: -1, assists: -1 })
      .limit(parseInt(limit));

    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchPlayerStats = async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;

    const stats = await PlayerStats.find({
      $or: [
        { player_name: { $regex: query, $options: 'i' } },
        { team_name: { $regex: query, $options: 'i' } },
        { competition_name: { $regex: query, $options: 'i' } },
      ],
    })
      .limit(parseInt(limit))
      .select(
        'player_name team_name competition_name goals assists matches_played season'
      );

    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCombinedStats = async (req, res) => {
  try {
    const { competitionId, season, limit = 10 } = req.query;

    const query = {};
    if (competitionId) query.competition_id = parseInt(competitionId);
    if (season) query.season = season;

    const [topScorers, topAssists, cleanSheets] = await Promise.all([
      PlayerStats.find(query)
        .sort({ goals: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name goals player_image'),

      PlayerStats.find(query)
        .sort({ assists: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name assists player_image'),

      PlayerStats.find({ ...query, position: { $in: ['Goalkeeper', 'GK'] } })
        .sort({ clean_sheets: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name clean_sheets player_image'),
    ]);

    res.json({
      top_scorers: topScorers,
      top_assists: topAssists,
      clean_sheets: cleanSheets,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCombinedStatsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { season, limit = 10 } = req.query;

    const query = { competition_id: parseInt(competitionId) };
    if (season) query.season = season;

    const [topScorers, topAssists, cleanSheets] = await Promise.all([
      PlayerStats.find(query)
        .sort({ goals: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name goals player_image'),

      PlayerStats.find(query)
        .sort({ assists: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name assists player_image'),

      PlayerStats.find({ ...query, position: { $in: ['Goalkeeper', 'GK'] } })
        .sort({ clean_sheets: -1 })
        .limit(parseInt(limit))
        .select('player_name team_name clean_sheets player_image'),
    ]);

    res.json({
      top_scorers: topScorers,
      top_assists: topAssists,
      clean_sheets: cleanSheets,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const bulkUpdatePlayerStats = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of updates' });
    }

    const bulkOps = req.body.map((update) => ({
      updateOne: {
        filter: {
          player_id: update.player_id,
          competition_id: update.competition_id,
          season: update.season,
        },
        update: { $set: update },
        upsert: true,
      },
    }));

    const result = await PlayerStats.bulkWrite(bulkOps);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createPlayerStats,
  createMultiplePlayerStats,
  updatePlayerStats,
  deletePlayerStats,
  getSinglePlayerStats,
  getTopScorers,
  getTopScorersByCompetition,
  getTopAssists,
  getTopAssistsByCompetition,
  getCleanSheets,
  getCleanSheetsByCompetition,
  getPlayerStatsByPlayerId,
  getPlayerStatsByTeam,
  getPlayerStatsByCompetition,
  getPlayerStatsBySeason,
  searchPlayerStats,
  getCombinedStats,
  getCombinedStatsByCompetition,
  bulkUpdatePlayerStats,
};
