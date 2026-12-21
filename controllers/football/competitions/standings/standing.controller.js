const {
  FootballStanding,
} = require('../../../../models/football/competitions/standings/standing.model');

const createStanding = async (req, res) => {
  try {
    const standing = new FootballStanding(req.body);
    await standing.save();
    res.status(201).json(standing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateStanding = async (req, res) => {
  try {
    const { id } = req.params;
    const standing = await FootballStanding.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!standing) {
      return res.status(404).json({ error: 'Standing not found' });
    }
    res.json(standing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleStanding = async (req, res) => {
  try {
    const { id } = req.params;
    const standing = await FootballStanding.findById(id);
    if (!standing) {
      return res.status(404).json({ error: 'Standing not found' });
    }
    res.json(standing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllStandings = async (req, res) => {
  try {
    const standings = await FootballStanding.find({});
    res.json(standings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getStandingsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const standings = await FootballStanding.find({
      competition_id: competitionId,
    });
    res.json(standings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getStandingsByCompetitionAndSeason = async (req, res) => {
  try {
    const { competitionId, season } = req.params;
    const standings = await FootballStanding.find({
      competition_id: competitionId,
      season: season,
    });
    res.json(standings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getStandingsByType = async (req, res) => {
  try {
    const { competitionId, season, type } = req.params;
    const standings = await FootballStanding.findOne({
      competition_id: competitionId,
      season: season,
      type: type,
    });
    if (!standings) {
      return res.status(404).json({ error: 'Standings not found' });
    }
    res.json(standings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamStanding = async (req, res) => {
  try {
    const { competitionId, season, teamId } = req.params;
    const standings = await FootballStanding.find({
      competition_id: competitionId,
      season: season,
      'rows.team_id': teamId,
    });

    if (!standings || standings.length === 0) {
      return res.status(404).json({ error: 'Team standing not found' });
    }

    const teamStandings = standings.map((standing) => {
      const teamRow = standing.rows.find(
        (row) => row.team_id.toString() === teamId.toString()
      );
      return {
        competition: standing.competition_name,
        season: standing.season,
        type: standing.type,
        standing: teamRow,
      };
    });

    res.json(teamStandings);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createStanding,
  updateStanding,
  getSingleStanding,
  getAllStandings,
  getStandingsByCompetition,
  getStandingsByCompetitionAndSeason,
  getStandingsByType,
  getTeamStanding,
};
