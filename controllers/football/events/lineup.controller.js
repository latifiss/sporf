const { MatchLineup } = require('../../../models/football/events/lineups.model');

const createMatchLineup = async (req, res) => {
  try {
    const lineup = new MatchLineup(req.body);
    await lineup.save();
    res.status(201).json(lineup);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatchLineup = async (req, res) => {
  try {
    const { id } = req.params;
    const lineup = await MatchLineup.findOneAndUpdate(
      { match_id: id },
      req.body,
      { new: true },
    );
    if (!lineup) {
      return res.status(404).json({ error: 'Match lineup not found' });
    }
    res.json(lineup);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchLineup = async (req, res) => {
  try {
    const { id } = req.params;
    const lineup = await MatchLineup.findOne({ match_id: id });
    if (!lineup) {
      return res.status(404).json({ error: 'Match lineup not found' });
    }
    res.json(lineup);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamLineup = async (req, res) => {
  try {
    const { matchId, teamId } = req.params;
    const lineup = await MatchLineup.findOne({ match_id: matchId });

    if (!lineup) {
      return res.status(404).json({ error: 'Match lineup not found' });
    }

    const teamLineup =
      teamId == lineup.home_team.team_id ? lineup.home_team : lineup.away_team;
    res.json(teamLineup);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayerLineupStatus = async (req, res) => {
  try {
    const { matchId, playerId } = req.params;
    const lineup = await MatchLineup.findOne({ match_id: matchId });

    if (!lineup) {
      return res.status(404).json({ error: 'Match lineup not found' });
    }

    let playerStatus = null;

    const homeStarter = lineup.home_team.startingXI.find(
      (p) => p.player_id == playerId,
    );
    const homeSub = lineup.home_team.substitutes.find(
      (p) => p.player_id == playerId,
    );

    const awayStarter = lineup.away_team.startingXI.find(
      (p) => p.player_id == playerId,
    );
    const awaySub = lineup.away_team.substitutes.find(
      (p) => p.player_id == playerId,
    );

    if (homeStarter)
      playerStatus = {
        ...homeStarter.toObject(),
        team: 'home',
        isStarter: true,
      };
    else if (homeSub)
      playerStatus = { ...homeSub.toObject(), team: 'home', isStarter: false };
    else if (awayStarter)
      playerStatus = {
        ...awayStarter.toObject(),
        team: 'away',
        isStarter: true,
      };
    else if (awaySub)
      playerStatus = { ...awaySub.toObject(), team: 'away', isStarter: false };

    if (!playerStatus) {
      return res
        .status(404)
        .json({ error: 'Player not found in match lineup' });
    }

    res.json(playerStatus);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLineupsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const lineups = await MatchLineup.find({ competition_id: competitionId });
    res.json(lineups);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLineupsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const lineups = await MatchLineup.find({
      $or: [{ 'home_team.team_id': teamId }, { 'away_team.team_id': teamId }],
    });
    res.json(lineups);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createMatchLineup,
  updateMatchLineup,
  getMatchLineup,
  getTeamLineup,
  getPlayerLineupStatus,
  getLineupsByCompetition,
  getLineupsByTeam,
};
