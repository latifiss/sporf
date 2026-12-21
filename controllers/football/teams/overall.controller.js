const Overall = require('../../../models/football/teams/overall.model');

const createOverall = async (req, res) => {
  try {
    const overall = new Overall(req.body);
    await overall.save();
    res.status(201).json(overall);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateOverall = async (req, res) => {
  try {
    const { id } = req.params;
    const overall = await Overall.findOneAndUpdate({ team_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }
    res.json(overall);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getOverallByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const overall = await Overall.findOne({ team_id: teamId });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }
    res.json(overall);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllOverall = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'statistics.goalsScored',
      sortOrder = 'desc',
    } = req.query;
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const overalls = await Overall.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort(sort);

    const total = await Overall.countDocuments();
    res.json({
      overalls,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getOverallSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const overall = await Overall.findOne({ team_id: teamId });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }

    const stats = overall.statistics;
    const summary = {
      teamInfo: {
        name: stats.competitor.name,
        shortName: stats.competitor.shortName,
        foundationYear: stats.competitor.foundationTime,
        marketValue: stats.competitor.marketValue,
        currency: stats.competitor.marketValueCurrency,
        totalPlayers: stats.competitor.totalPlayers,
        venue: {
          name: stats.competitor.venue.name,
          capacity: stats.competitor.venue.capacity,
          city: stats.competitor.venue.city,
        },
        coach: {
          name: stats.competitor.coach.name,
          age: stats.competitor.coach.age,
          preferredFormation: stats.competitor.coach.preferredFormation,
        },
      },
      seasonInfo: {
        season: stats.season.year,
        competition: stats.season.competition.name,
        currentRound: stats.season.competition.curRound,
        totalRounds: stats.season.competition.roundCount,
      },
      performance: {
        matches: stats.matches,
        goalsScored: stats.goalsScored,
        goalsConceded: stats.goalConceded,
        goalDifference: stats.goalsScored - stats.goalConceded,
        assists: stats.assists,
        possession: stats.ballPossession,
        avgShotsPerGame: stats.shotsPerGame,
        discipline: {
          yellowCards: stats.yellowCards,
          redCards: stats.redCards,
          yellow2RedCards: stats.yellow2redCards,
        },
      },
      efficiency: {
        shotAccuracy:
          stats.shots > 0 ? (stats.shotsOnTarget / stats.shots) * 100 : 0,
        passAccuracy:
          stats.passes > 0 ? (stats.passesAccuracy / stats.passes) * 100 : 0,
        crossAccuracy:
          stats.crosses > 0 ? (stats.crossesAccuracy / stats.crosses) * 100 : 0,
        longBallAccuracy:
          stats.longBalls > 0
            ? (stats.longBallsAccuracy / stats.longBalls) * 100
            : 0,
        duelWinRate: stats.duels > 0 ? (stats.duelsWon / stats.duels) * 100 : 0,
        dribbleSuccessRate:
          stats.dribble > 0 ? (stats.dribbleSucc / stats.dribble) * 100 : 0,
      },
    };

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamBasicInfo = async (req, res) => {
  try {
    const { teamId } = req.params;
    const overall = await Overall.findOne({ team_id: teamId });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }

    const stats = overall.statistics;
    const basicInfo = {
      team_id: teamId,
      name: stats.competitor.name,
      shortName: stats.competitor.shortName,
      logo: stats.competitor.logo,
      foundationYear: stats.competitor.foundationTime,
      marketValue: stats.competitor.marketValue,
      currency: stats.competitor.marketValueCurrency,
      venue: {
        name: stats.competitor.venue.name,
        capacity: stats.competitor.venue.capacity,
        city: stats.competitor.venue.city,
        country: stats.competitor.venue.country,
      },
      coach: {
        name: stats.competitor.coach.name,
        age: stats.competitor.coach.age,
        nationality: stats.competitor.coach.nationality,
        preferredFormation: stats.competitor.coach.preferredFormation,
      },
      squad: {
        totalPlayers: stats.competitor.totalPlayers,
        foreignPlayers: stats.competitor.foreignPlayers,
        nationalPlayers: stats.competitor.nationalPlayers,
      },
    };

    res.json(basicInfo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamPerformance = async (req, res) => {
  try {
    const { teamId } = req.params;
    const overall = await Overall.findOne({ team_id: teamId });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }

    const stats = overall.statistics;
    const performance = {
      season: stats.season.year,
      competition: stats.season.competition.name,
      matches: stats.matches,
      goals: {
        scored: stats.goalsScored,
        conceded: stats.goalConceded,
        difference: stats.goalsScored - stats.goalConceded,
        perMatch:
          stats.matches > 0
            ? (stats.goalsScored / stats.matches).toFixed(2)
            : 0,
        concededPerMatch:
          stats.matches > 0
            ? (stats.goalConceded / stats.matches).toFixed(2)
            : 0,
      },
      attacking: {
        shots: stats.shots,
        shotsOnTarget: stats.shotsOnTarget,
        shotAccuracy:
          stats.shots > 0
            ? ((stats.shotsOnTarget / stats.shots) * 100).toFixed(1)
            : 0,
        keyPasses: stats.keyPasses,
        assists: stats.assists,
        corners: stats.cornerKicks,
        freekickGoals: stats.freekickGoals,
        fastbreakGoals: stats.fastbreakGoals,
      },
      possession: {
        percentage: stats.ballPossession,
        passes: stats.passes,
        passAccuracy:
          stats.passes > 0
            ? ((stats.passesAccuracy / stats.passes) * 100).toFixed(1)
            : 0,
        crosses: stats.crosses,
        crossAccuracy:
          stats.crosses > 0
            ? ((stats.crossesAccuracy / stats.crosses) * 100).toFixed(1)
            : 0,
        longBalls: stats.longBalls,
        longBallAccuracy:
          stats.longBalls > 0
            ? ((stats.longBallsAccuracy / stats.longBalls) * 100).toFixed(1)
            : 0,
      },
      defending: {
        tackles: stats.tackles,
        interceptions: stats.interceptions,
        clearances: stats.clearances,
        blockedShots: stats.blockedShots,
        fouls: stats.fouls,
        offsides: stats.offsides,
      },
      discipline: {
        yellowCards: stats.yellowCards,
        redCards: stats.redCards,
        yellow2RedCards: stats.yellow2redCards,
        fouls: stats.fouls,
        wasFouled: stats.wasFouled,
      },
    };

    res.json(performance);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopTeamsByMarketValue = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const teams = await Overall.find()
      .sort({ 'statistics.competitor.marketValue': -1 })
      .limit(parseInt(limit));

    const simplifiedTeams = teams.map((team) => ({
      team_id: team.team_id,
      name: team.statistics.competitor.name,
      shortName: team.statistics.competitor.shortName,
      marketValue: team.statistics.competitor.marketValue,
      currency: team.statistics.competitor.marketValueCurrency,
      totalPlayers: team.statistics.competitor.totalPlayers,
      coach: team.statistics.competitor.coach.name,
      venue: team.statistics.competitor.venue.name,
    }));

    res.json(simplifiedTeams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamComparison = async (req, res) => {
  try {
    const { teamId1, teamId2 } = req.params;

    const [team1, team2] = await Promise.all([
      Overall.findOne({ team_id: teamId1 }),
      Overall.findOne({ team_id: teamId2 }),
    ]);

    if (!team1 || !team2) {
      return res.status(404).json({ error: 'One or both teams not found' });
    }

    const comparison = {
      team1: {
        name: team1.statistics.competitor.name,
        marketValue: team1.statistics.competitor.marketValue,
      },
      team2: {
        name: team2.statistics.competitor.name,
        marketValue: team2.statistics.competitor.marketValue,
      },
      metrics: {
        marketValue: {
          team1: team1.statistics.competitor.marketValue,
          team2: team2.statistics.competitor.marketValue,
          difference:
            parseInt(team1.statistics.competitor.marketValue) -
            parseInt(team2.statistics.competitor.marketValue),
        },
        squadSize: {
          team1: team1.statistics.competitor.totalPlayers,
          team2: team2.statistics.competitor.totalPlayers,
          difference:
            team1.statistics.competitor.totalPlayers -
            team2.statistics.competitor.totalPlayers,
        },
        venueCapacity: {
          team1: team1.statistics.competitor.venue.capacity,
          team2: team2.statistics.competitor.venue.capacity,
          difference:
            team1.statistics.competitor.venue.capacity -
            team2.statistics.competitor.venue.capacity,
        },
        goalsScored: {
          team1: team1.statistics.goalsScored,
          team2: team2.statistics.goalsScored,
          difference:
            team1.statistics.goalsScored - team2.statistics.goalsScored,
        },
        possession: {
          team1: team1.statistics.ballPossession,
          team2: team2.statistics.ballPossession,
          difference:
            team1.statistics.ballPossession - team2.statistics.ballPossession,
        },
      },
      advantages: {
        team1: [],
        team2: [],
      },
    };

    if (
      parseInt(team1.statistics.competitor.marketValue) >
      parseInt(team2.statistics.competitor.marketValue)
    ) {
      comparison.advantages.team1.push('Higher market value');
    } else if (
      parseInt(team2.statistics.competitor.marketValue) >
      parseInt(team1.statistics.competitor.marketValue)
    ) {
      comparison.advantages.team2.push('Higher market value');
    }

    if (
      team1.statistics.competitor.venue.capacity >
      team2.statistics.competitor.venue.capacity
    ) {
      comparison.advantages.team1.push('Larger stadium');
    } else if (
      team2.statistics.competitor.venue.capacity >
      team1.statistics.competitor.venue.capacity
    ) {
      comparison.advantages.team2.push('Larger stadium');
    }

    if (team1.statistics.goalsScored > team2.statistics.goalsScored) {
      comparison.advantages.team1.push('More goals scored');
    } else if (team2.statistics.goalsScored > team1.statistics.goalsScored) {
      comparison.advantages.team2.push('More goals scored');
    }

    if (team1.statistics.ballPossession > team2.statistics.ballPossession) {
      comparison.advantages.team1.push('More possession');
    } else if (
      team2.statistics.ballPossession > team1.statistics.ballPossession
    ) {
      comparison.advantages.team2.push('More possession');
    }

    res.json(comparison);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCoachHistory = async (req, res) => {
  try {
    const { teamId } = req.params;
    const overall = await Overall.findOne({ team_id: teamId });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }

    const coach = overall.statistics.competitor.coach;
    const history = {
      coach: {
        name: coach.name,
        age: coach.age,
        nationality: coach.nationality,
        preferredFormation: coach.preferredFormation,
      },
      careerHistory: coach.resume.map((job) => ({
        team: job.team.name,
        joined: new Date(job.joined * 1000).toISOString().split('T')[0],
        left: job.contract_until
          ? new Date(job.contract_until * 1000).toISOString().split('T')[0]
          : 'Present',
        matches: job.matches,
        record: `${job.win}W ${job.draw}D ${job.lose}L`,
        winRate:
          job.matches > 0 ? ((job.win / job.matches) * 100).toFixed(1) : 0,
        pointsPerMatch: job.ppm,
        goalRatio: job.goal_ppt,
        playersUsed: job.players_used,
      })),
    };

    res.json(history);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteOverall = async (req, res) => {
  try {
    const { id } = req.params;
    const overall = await Overall.findOneAndDelete({ team_id: id });
    if (!overall) {
      return res.status(404).json({ error: 'Overall stats not found' });
    }
    res.json({ message: 'Overall stats deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createOverall,
  updateOverall,
  getOverallByTeamId,
  getAllOverall,
  getOverallSummary,
  getTeamBasicInfo,
  getTeamPerformance,
  getTopTeamsByMarketValue,
  getTeamComparison,
  getCoachHistory,
  deleteOverall,
};
