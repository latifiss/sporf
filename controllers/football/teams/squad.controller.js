const Squad = require('../../../models/football/teams/squad.model');

const createSquad = async (req, res) => {
  try {
    const squad = new Squad(req.body);
    await squad.save();
    res.status(201).json(squad);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateSquad = async (req, res) => {
  try {
    const { id } = req.params;
    const squad = await Squad.findOneAndUpdate({ team_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }
    res.json(squad);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSquadByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const squad = await Squad.findOne({ team_id: teamId });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }
    res.json(squad);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllSquads = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const squads = await Squad.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Squad.countDocuments();
    res.json({
      squads,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSquadSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const squad = await Squad.findOne({ team_id: teamId });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }

    const summary = {
      totalPlayers: 0,
      goalkeepers: squad.goalkeepers.length,
      defenders: squad.defenders.length,
      midfielders: squad.midfielders.length,
      forwards: squad.forwards.length,
      totalMarketValue: 0,
      averageAge: 0,
      nationalities: new Set(),
      topPlayers: [],
    };

    let totalAge = 0;
    let playerCount = 0;

    const allPlayers = [
      ...squad.goalkeepers,
      ...squad.defenders,
      ...squad.midfielders,
      ...squad.forwards,
    ];

    allPlayers.forEach((player) => {
      summary.totalPlayers++;
      summary.totalMarketValue += player.player.marketValue || 0;
      totalAge += player.player.age || 0;
      playerCount++;

      if (player.player.country && player.player.country.nationality) {
        summary.nationalities.add(player.player.country.nationality);
      }
    });

    summary.averageAge = playerCount > 0 ? totalAge / playerCount : 0;
    summary.nationalities = Array.from(summary.nationalities);

    summary.topPlayers = allPlayers
      .filter((player) => player.player.marketValue > 0)
      .sort((a, b) => b.player.marketValue - a.player.marketValue)
      .slice(0, 5)
      .map((player) => ({
        name: player.player.name,
        position: player.player.position,
        marketValue: player.player.marketValue,
        age: player.player.age,
      }));

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByPosition = async (req, res) => {
  try {
    const { teamId, position } = req.params;
    const squad = await Squad.findOne({ team_id: teamId });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }

    let players = [];
    switch (position.toUpperCase()) {
      case 'G':
        players = squad.goalkeepers;
        break;
      case 'D':
        players = squad.defenders;
        break;
      case 'M':
        players = squad.midfielders;
        break;
      case 'F':
        players = squad.forwards;
        break;
      default:
        return res.status(400).json({ error: 'Invalid position' });
    }

    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopScorers = async (req, res) => {
  try {
    const { teamId } = req.params;
    const squad = await Squad.findOne({ team_id: teamId });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }

    const allPlayers = [
      ...squad.goalkeepers,
      ...squad.defenders,
      ...squad.midfielders,
      ...squad.forwards,
    ];

    const topScorers = allPlayers
      .filter((player) => player.goals > 0)
      .sort((a, b) => b.goals - a.goals)
      .slice(0, 10)
      .map((player) => ({
        name: player.player.name,
        position: player.player.position,
        goals: player.goals,
        matches: player.matches,
        assists: player.assists,
      }));

    res.json(topScorers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMostValuablePlayers = async (req, res) => {
  try {
    const { teamId } = req.params;
    const squad = await Squad.findOne({ team_id: teamId });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }

    const allPlayers = [
      ...squad.goalkeepers,
      ...squad.defenders,
      ...squad.midfielders,
      ...squad.forwards,
    ];

    const mostValuable = allPlayers
      .filter((player) => player.player.marketValue > 0)
      .sort((a, b) => b.player.marketValue - a.player.marketValue)
      .slice(0, 10)
      .map((player) => ({
        name: player.player.name,
        position: player.player.position,
        marketValue: player.player.marketValue,
        age: player.player.age,
      }));

    res.json(mostValuable);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteSquad = async (req, res) => {
  try {
    const { id } = req.params;
    const squad = await Squad.findOneAndDelete({ team_id: id });
    if (!squad) {
      return res.status(404).json({ error: 'Squad not found' });
    }
    res.json({ message: 'Squad deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createSquad,
  updateSquad,
  getSquadByTeamId,
  getAllSquads,
  getSquadSummary,
  getPlayersByPosition,
  getTopScorers,
  getMostValuablePlayers,
  deleteSquad,
};
