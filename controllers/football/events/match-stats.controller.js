const { matchStats } = require('../../../models/football/events/match-stats.model');

const createMatchStats = async (req, res) => {
  try {
    const stats = new matchStats(req.body);
    await stats.save();
    res.status(201).json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const updatedStats = await matchStats.findOneAndUpdate(
      { match_id: matchId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedStats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json(updatedStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });
    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamMatchStats = async (req, res) => {
  try {
    const { matchId, teamId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });

    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }

    const teamStats =
      stats.home_team.team_id.toString() === teamId.toString()
        ? stats.home_team
        : stats.away_team.team_id.toString() === teamId.toString()
        ? stats.away_team
        : null;

    if (!teamStats) {
      return res.status(404).json({ error: 'Team not found in this match' });
    }

    res.json(teamStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const compareMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });

    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }

    const comparison = {
      match_id: stats.match_id,
      possession: {
        home: stats.home_team.possession,
        away: stats.away_team.possession,
      },
      shots: {
        home: stats.home_team.total_shots,
        away: stats.away_team.total_shots,
      },
      shots_on_target: {
        home: stats.home_team.shots_on_target,
        away: stats.away_team.shots_on_target,
      },
      corners: {
        home: stats.home_team.corners,
        away: stats.away_team.corners,
      },
      fouls: {
        home: stats.home_team.fouls,
        away: stats.away_team.fouls,
      },
      cards: {
        yellow: {
          home: stats.home_team.yellow_cards,
          away: stats.away_team.yellow_cards,
        },
        red: {
          home: stats.home_team.red_cards,
          away: stats.away_team.red_cards,
        },
      },
    };

    res.json(comparison);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamSeasonStats = async (req, res) => {
  try {
    const { teamId } = req.params;
    const allStats = await matchStats.find({
      $or: [{ 'home_team.team_id': teamId }, { 'away_team.team_id': teamId }],
    });

    if (!allStats || allStats.length === 0) {
      return res
        .status(404)
        .json({ error: 'No statistics found for this team' });
    }

    const aggregatedStats = {
      team_id: teamId,
      team_name:
        allStats[0].home_team.team_id.toString() === teamId.toString()
          ? allStats[0].home_team.team_name
          : allStats[0].away_team.team_name,
      total_matches: allStats.length,
      avg_possession: 0,
      total_shots: 0,
      total_shots_on_target: 0,
      total_fouls: 0,
      total_yellow_cards: 0,
      total_red_cards: 0,
      total_corners: 0,
    };

    allStats.forEach((match) => {
      const isHome = match.home_team.team_id.toString() === teamId.toString();
      const teamData = isHome ? match.home_team : match.away_team;

      aggregatedStats.avg_possession += teamData.possession || 0;
      aggregatedStats.total_shots += teamData.total_shots || 0;
      aggregatedStats.total_shots_on_target += teamData.shots_on_target || 0;
      aggregatedStats.total_fouls += teamData.fouls || 0;
      aggregatedStats.total_yellow_cards += teamData.yellow_cards || 0;
      aggregatedStats.total_red_cards += teamData.red_cards || 0;
      aggregatedStats.total_corners += teamData.corners || 0;
    });

    aggregatedStats.avg_possession = parseFloat(
      (aggregatedStats.avg_possession / allStats.length).toFixed(1)
    );
    aggregatedStats.avg_shots_per_match = parseFloat(
      (aggregatedStats.total_shots / allStats.length).toFixed(1)
    );
    aggregatedStats.avg_fouls_per_match = parseFloat(
      (aggregatedStats.total_fouls / allStats.length).toFixed(1)
    );

    res.json(aggregatedStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const deletedStats = await matchStats.findOneAndDelete({
      match_id: matchId,
    });
    if (!deletedStats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json({ message: 'Match statistics deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createMatchStats,
  updateMatchStats,
  getMatchStats,
  getTeamMatchStats,
  compareMatchStats,
  getTeamSeasonStats,
  deleteMatchStats,
};
