const Match = require('../../../models/football/players/matches.model');

const createMatch = async (req, res) => {
  try {
    const match = new Match(req.body);
    await match.save();
    res.status(201).json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findOneAndUpdate({ player_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByPlayerId = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { limit = 20, page = 1, tournament, status } = req.query;

    let query = { player_id: playerId };

    if (tournament) {
      query['events.tournament.name'] = tournament;
    }
    if (status) {
      query['events.status.description'] = status;
    }

    const matches = await Match.find(query)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ 'events.startTimestamp': -1 });

    if (!matches || matches.length === 0) {
      return res.status(404).json({ error: 'Match data not found' });
    }

    const total = await Match.countDocuments(query);
    res.json({
      matches,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllMatches = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const matches = await Match.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Match.countDocuments();
    res.json({
      matches,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchStatsSummary = async (req, res) => {
  try {
    const { playerId } = req.params;
    const match = await Match.findOne({ player_id: playerId });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }

    const stats = {
      totalMatches: match.events.length,
      matchesPlayed: 0,
      matchesOnBench: 0,
      totalMinutes: 0,
      averageRating: 0,
      tournaments: [],
      teamsPlayedFor: [],
      wins: 0,
      draws: 0,
      losses: 0,
      byTournament: {},
      byYear: {},
    };

    let totalRating = 0;
    const tournamentStats = {};
    const yearStats = {};

    match.events.forEach((event) => {
      const played = match.incidentsMap && match.incidentsMap[event.id];
      const onBench = match.onBenchMap && match.onBenchMap[event.id];
      const rating =
        match.statisticsMap && match.statisticsMap[event.id]
          ? match.statisticsMap[event.id].rating
          : 0;
      const minutesPlayed =
        match.incidentsMap && match.incidentsMap[event.id]
          ? match.incidentsMap[event.id].minutesPlayed
          : 0;
      const teamId = match.playedForTeamMap && match.playedForTeamMap[event.id];
      const tournamentName = event.tournament
        ? event.tournament.name
        : 'Unknown';
      const year = new Date(event.startTimestamp * 1000).getFullYear();

      if (played) {
        stats.matchesPlayed++;
        stats.totalMinutes += minutesPlayed;
        if (rating > 0) {
          totalRating += rating;
        }
      }

      if (onBench) {
        stats.matchesOnBench++;
      }

      if (!stats.tournaments.includes(tournamentName)) {
        stats.tournaments.push(tournamentName);
      }

      if (teamId && !stats.teamsPlayedFor.includes(teamId)) {
        stats.teamsPlayedFor.push(teamId);
      }

      if (event.winnerCode === 1 && teamId === event.homeTeam.id) {
        stats.wins++;
      } else if (event.winnerCode === 2 && teamId === event.awayTeam.id) {
        stats.wins++;
      } else if (event.winnerCode === 3) {
        stats.draws++;
      } else {
        stats.losses++;
      }

      if (!tournamentStats[tournamentName]) {
        tournamentStats[tournamentName] = { played: 0, goals: 0, assists: 0 };
      }
      tournamentStats[tournamentName].played++;

      if (!yearStats[year]) {
        yearStats[year] = { played: 0 };
      }
      yearStats[year].played++;
    });

    stats.averageRating =
      stats.matchesPlayed > 0 ? totalRating / stats.matchesPlayed : 0;
    stats.byTournament = tournamentStats;
    stats.byYear = yearStats;

    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByTournament = async (req, res) => {
  try {
    const { playerId, tournamentName } = req.params;
    const match = await Match.findOne({ player_id: playerId });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }

    const tournamentMatches = match.events.filter(
      (event) => event.tournament && event.tournament.name === tournamentName
    );

    res.json(tournamentMatches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByTeam = async (req, res) => {
  try {
    const { playerId, teamId } = req.params;
    const match = await Match.findOne({ player_id: playerId });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }

    const teamMatches = match.events.filter(
      (event) =>
        match.playedForTeamMap && match.playedForTeamMap[event.id] === teamId
    );

    res.json(teamMatches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getRecentMatches = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { limit = 10 } = req.query;

    const match = await Match.findOne({ player_id: playerId });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }

    const recentMatches = match.events
      .sort((a, b) => b.startTimestamp - a.startTimestamp)
      .slice(0, parseInt(limit));

    res.json(recentMatches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findOneAndDelete({ player_id: id });
    if (!match) {
      return res.status(404).json({ error: 'Match data not found' });
    }
    res.json({ message: 'Match data deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createMatch,
  updateMatch,
  getMatchesByPlayerId,
  getAllMatches,
  getMatchStatsSummary,
  getMatchesByTournament,
  getMatchesByTeam,
  getRecentMatches,
  deleteMatch,
};
