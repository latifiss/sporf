const TeamPlayers = require('../../../models/football/teams/players.model');

const createTeamPlayers = async (req, res) => {
  try {
    const teamPlayers = new TeamPlayers(req.body);
    await teamPlayers.save();
    res.status(201).json(teamPlayers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateTeamPlayers = async (req, res) => {
  try {
    const { id } = req.params;
    const teamPlayers = await TeamPlayers.findOneAndUpdate(
      { team_id: id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }
    res.json(teamPlayers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamPlayersByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { position, country, minAge, maxAge, minValue, maxValue } = req.query;

    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    let filteredPlayers = teamPlayers.players;

    if (position) {
      filteredPlayers = filteredPlayers.filter(
        (player) => player.player.position === position.toUpperCase()
      );
    }

    if (country) {
      filteredPlayers = filteredPlayers.filter((player) =>
        player.player.country.name.toLowerCase().includes(country.toLowerCase())
      );
    }

    if (minAge) {
      filteredPlayers = filteredPlayers.filter(
        (player) => player.player.age >= parseInt(minAge)
      );
    }

    if (maxAge) {
      filteredPlayers = filteredPlayers.filter(
        (player) => player.player.age <= parseInt(maxAge)
      );
    }

    if (minValue) {
      filteredPlayers = filteredPlayers.filter(
        (player) => player.player.marketValue >= parseInt(minValue)
      );
    }

    if (maxValue) {
      filteredPlayers = filteredPlayers.filter(
        (player) => player.player.marketValue <= parseInt(maxValue)
      );
    }

    res.json({
      players: filteredPlayers,
      total: filteredPlayers.length,
      foreignPlayers: teamPlayers.foreignPlayers,
      nationalPlayers: teamPlayers.nationalPlayers,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllTeamPlayers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const teamPlayers = await TeamPlayers.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await TeamPlayers.countDocuments();
    res.json({
      teamPlayers,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamPlayersSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    const summary = {
      totalPlayers: teamPlayers.players.length,
      foreignPlayers: teamPlayers.foreignPlayers,
      nationalPlayers: teamPlayers.nationalPlayers,
      averageAge: 0,
      averageHeight: 0,
      totalMarketValue: 0,
      positions: {},
      countries: new Set(),
      ageGroups: {
        under20: 0,
        twentyTo25: 0,
        twentySixTo30: 0,
        over30: 0,
      },
      topPlayers: [],
    };

    let totalAge = 0;
    let totalHeight = 0;

    teamPlayers.players.forEach((player) => {
      const p = player.player;

      totalAge += p.age || 0;
      totalHeight += p.height || 0;
      summary.totalMarketValue += p.marketValue || 0;

      if (!summary.positions[p.position]) {
        summary.positions[p.position] = 0;
      }
      summary.positions[p.position]++;

      if (p.country && p.country.name) {
        summary.countries.add(p.country.name);
      }

      if (p.age < 20) summary.ageGroups.under20++;
      else if (p.age <= 25) summary.ageGroups.twentyTo25++;
      else if (p.age <= 30) summary.ageGroups.twentySixTo30++;
      else summary.ageGroups.over30++;
    });

    summary.averageAge =
      teamPlayers.players.length > 0
        ? totalAge / teamPlayers.players.length
        : 0;
    summary.averageHeight =
      teamPlayers.players.length > 0
        ? totalHeight / teamPlayers.players.length
        : 0;
    summary.countries = Array.from(summary.countries);

    summary.topPlayers = teamPlayers.players
      .map((player) => player.player)
      .filter((p) => p.marketValue > 0)
      .sort((a, b) => b.marketValue - a.marketValue)
      .slice(0, 5)
      .map((p) => ({
        name: p.name,
        position: p.position,
        marketValue: p.marketValue,
        age: p.age,
        country: p.country ? p.country.name : 'Unknown',
      }));

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByPosition = async (req, res) => {
  try {
    const { teamId, position } = req.params;
    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    const playersByPosition = teamPlayers.players.filter(
      (player) => player.player.position === position.toUpperCase()
    );

    res.json(playersByPosition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByCountry = async (req, res) => {
  try {
    const { teamId, countryName } = req.params;
    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    const playersByCountry = teamPlayers.players.filter(
      (player) =>
        player.player.country &&
        player.player.country.name
          .toLowerCase()
          .includes(countryName.toLowerCase())
    );

    res.json(playersByCountry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopPlayersByMarketValue = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 10 } = req.query;

    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    const topPlayers = teamPlayers.players
      .map((player) => player.player)
      .filter((p) => p.marketValue > 0)
      .sort((a, b) => b.marketValue - a.marketValue)
      .slice(0, parseInt(limit))
      .map((p) => ({
        name: p.name,
        position: p.position,
        shirtNumber: p.shirtNumber,
        marketValue: p.marketValue,
        age: p.age,
        country: p.country ? p.country.name : 'Unknown',
      }));

    res.json(topPlayers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getYoungestPlayers = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 10 } = req.query;

    const teamPlayers = await TeamPlayers.findOne({ team_id: teamId });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }

    const youngestPlayers = teamPlayers.players
      .map((player) => player.player)
      .sort((a, b) => a.age - b.age)
      .slice(0, parseInt(limit))
      .map((p) => ({
        name: p.name,
        position: p.position,
        shirtNumber: p.shirtNumber,
        age: p.age,
        marketValue: p.marketValue,
        country: p.country ? p.country.name : 'Unknown',
      }));

    res.json(youngestPlayers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteTeamPlayers = async (req, res) => {
  try {
    const { id } = req.params;
    const teamPlayers = await TeamPlayers.findOneAndDelete({ team_id: id });
    if (!teamPlayers) {
      return res.status(404).json({ error: 'Team players not found' });
    }
    res.json({ message: 'Team players deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createTeamPlayers,
  updateTeamPlayers,
  getTeamPlayersByTeamId,
  getAllTeamPlayers,
  getTeamPlayersSummary,
  getPlayersByPosition,
  getPlayersByCountry,
  getTopPlayersByMarketValue,
  getYoungestPlayers,
  deleteTeamPlayers,
};
