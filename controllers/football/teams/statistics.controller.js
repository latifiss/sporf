const Statistics = require('../../../models/football/teams/statistics.model');

const createStatistics = async (req, res) => {
  try {
    const statistics = new Statistics(req.body);
    await statistics.save();
    res.status(201).json(statistics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    const statistics = await Statistics.findOneAndUpdate(
      { team_id: id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!statistics) {
      return res.status(404).json({ error: 'Statistics not found' });
    }
    res.json(statistics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getStatisticsByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const statistics = await Statistics.findOne({ team_id: teamId });
    if (!statistics) {
      return res.status(404).json({ error: 'Statistics not found' });
    }
    res.json(statistics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllStatistics = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'goals',
      sortOrder = 'desc',
    } = req.query;
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const statistics = await Statistics.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort(sort);

    const total = await Statistics.countDocuments();
    res.json({
      statistics,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getStatisticsSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const statistics = await Statistics.findOne({ team_id: teamId });
    if (!statistics) {
      return res.status(404).json({ error: 'Statistics not found' });
    }

    const summary = {
      matches: statistics.matches,
      goals: statistics.goals,
      goalsAgainst: statistics.goals_against,
      goalDifference: statistics.goals - statistics.goals_against,
      avgGoalsPerGame: statistics.attacking_stat.goals_per_game,
      avgGoalsAgainstPerGame: statistics.goals_against / statistics.matches,
      cleanSheets: 0,
      possession: statistics.ball_possession,
      totalShots: statistics.shots,
      shotsOnTarget: statistics.shots_on_target,
      shotAccuracy:
        statistics.shots > 0
          ? (statistics.shots_on_target / statistics.shots) * 100
          : 0,
      passingAccuracy:
        statistics.passes > 0
          ? (statistics.passes_accuracy / statistics.passes) * 100
          : 0,
      discipline: {
        yellowCards: statistics.yellow_cards,
        redCards: statistics.red_cards,
        yellow2Red: statistics.yellow2red_cards,
        fouls: statistics.fouls,
      },
      efficiency: {
        goalConversion: statistics.attacking_stat.goal_conversion,
        penaltySuccess:
          statistics.penalty > 0
            ? (statistics.freekick_goals / statistics.penalty) * 100
            : 0,
        fastbreakSuccess:
          statistics.fastbreaks > 0
            ? (statistics.fastbreak_goals / statistics.fastbreaks) * 100
            : 0,
      },
    };

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopTeamsByStat = async (req, res) => {
  try {
    const { stat } = req.params;
    const { limit = 10 } = req.query;

    let sortField = stat;
    if (stat === 'goals_per_game') sortField = 'attacking_stat.goals_per_game';
    else if (stat === 'possession') sortField = 'ball_possession';
    else if (stat === 'pass_accuracy') sortField = 'passes_accuracy';
    else if (stat === 'tackles_per_game')
      sortField = 'defending_stat.tackles_per_game';

    const teams = await Statistics.find()
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit));

    const simplifiedTeams = teams.map((team) => ({
      team_id: team.team_id,
      team_name: team.competitor_id,
      [stat]:
        team[stat] ||
        (team.attacking_stat && team.attacking_stat[stat]) ||
        (team.defending_stat && team.defending_stat[stat]) ||
        team[sortField],
      matches: team.matches,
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
      Statistics.findOne({ team_id: teamId1 }),
      Statistics.findOne({ team_id: teamId2 }),
    ]);

    if (!team1 || !team2) {
      return res.status(404).json({ error: 'One or both teams not found' });
    }

    const comparison = {
      team1: {
        team_id: team1.team_id,
        name: team1.competitor_id,
      },
      team2: {
        team_id: team2.team_id,
        name: team2.competitor_id,
      },
      metrics: {
        matches: {
          team1: team1.matches,
          team2: team2.matches,
        },
        goals: {
          team1: team1.goals,
          team2: team2.goals,
          difference: team1.goals - team2.goals,
        },
        goalsAgainst: {
          team1: team1.goals_against,
          team2: team2.goals_against,
          difference: team1.goals_against - team2.goals_against,
        },
        possession: {
          team1: team1.ball_possession,
          team2: team2.ball_possession,
          difference: team1.ball_possession - team2.ball_possession,
        },
        shotsPerGame: {
          team1: team1.attacking_stat.shots_per_game,
          team2: team2.attacking_stat.shots_per_game,
          difference:
            team1.attacking_stat.shots_per_game -
            team2.attacking_stat.shots_per_game,
        },
        passAccuracy: {
          team1:
            team1.passes > 0 ? (team1.passes_accuracy / team1.passes) * 100 : 0,
          team2:
            team2.passes > 0 ? (team2.passes_accuracy / team2.passes) * 100 : 0,
          difference:
            (team1.passes > 0
              ? (team1.passes_accuracy / team1.passes) * 100
              : 0) -
            (team2.passes > 0
              ? (team2.passes_accuracy / team2.passes) * 100
              : 0),
        },
        tacklesPerGame: {
          team1: team1.defending_stat.tackles_per_game,
          team2: team2.defending_stat.tackles_per_game,
          difference:
            team1.defending_stat.tackles_per_game -
            team2.defending_stat.tackles_per_game,
        },
        yellowCards: {
          team1: team1.yellow_cards,
          team2: team2.yellow_cards,
          difference: team1.yellow_cards - team2.yellow_cards,
        },
      },
      advantages: {
        team1: [],
        team2: [],
      },
    };

    if (team1.goals > team2.goals)
      comparison.advantages.team1.push('More goals scored');
    else if (team2.goals > team1.goals)
      comparison.advantages.team2.push('More goals scored');

    if (team1.goals_against < team2.goals_against)
      comparison.advantages.team1.push('Better defense');
    else if (team2.goals_against < team1.goals_against)
      comparison.advantages.team2.push('Better defense');

    if (team1.ball_possession > team2.ball_possession)
      comparison.advantages.team1.push('More possession');
    else if (team2.ball_possession > team1.ball_possession)
      comparison.advantages.team2.push('More possession');

    const team1PassAccuracy =
      team1.passes > 0 ? (team1.passes_accuracy / team1.passes) * 100 : 0;
    const team2PassAccuracy =
      team2.passes > 0 ? (team2.passes_accuracy / team2.passes) * 100 : 0;
    if (team1PassAccuracy > team2PassAccuracy)
      comparison.advantages.team1.push('Better passing accuracy');
    else if (team2PassAccuracy > team1PassAccuracy)
      comparison.advantages.team2.push('Better passing accuracy');

    res.json(comparison);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamStatsByCategory = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { category } = req.query;

    const statistics = await Statistics.findOne({ team_id: teamId });
    if (!statistics) {
      return res.status(404).json({ error: 'Statistics not found' });
    }

    let categoryStats = {};
    switch (category) {
      case 'attacking':
        categoryStats = {
          goals: statistics.goals,
          goalsPerGame: statistics.attacking_stat.goals_per_game,
          shots: statistics.shots,
          shotsOnTarget: statistics.shots_on_target,
          shotAccuracy:
            statistics.shots > 0
              ? (statistics.shots_on_target / statistics.shots) * 100
              : 0,
          penaltyGoals: statistics.penalty,
          freekickGoals: statistics.freekick_goals,
          fastbreakGoals: statistics.fastbreak_goals,
          goalConversion: statistics.attacking_stat.goal_conversion,
        };
        break;
      case 'defending':
        categoryStats = {
          goalsAgainst: statistics.goals_against,
          tackles: statistics.tackles,
          tacklesPerGame: statistics.defending_stat.tackles_per_game,
          interceptions: statistics.interceptions,
          interceptionsPerGame:
            statistics.defending_stat.interceptions_per_game,
          clearances: statistics.clearances,
          clearancesPerGame: statistics.defending_stat.clearances_per_game,
          blockedShots: statistics.blocked_shots,
          fouls: statistics.fouls,
        };
        break;
      case 'passing':
        categoryStats = {
          passes: statistics.passes,
          passesAccuracy: statistics.passes_accuracy,
          passAccuracyPercentage:
            statistics.passes > 0
              ? (statistics.passes_accuracy / statistics.passes) * 100
              : 0,
          keyPasses: statistics.key_passes,
          keyPassesPerGame: statistics.assists_stat.key_passes_per_game,
          crosses: statistics.crosses,
          crossesAccuracy: statistics.crosses_accuracy,
          crossAccuracyPercentage:
            statistics.crosses > 0
              ? (statistics.crosses_accuracy / statistics.crosses) * 100
              : 0,
          longBalls: statistics.long_balls,
          longBallsAccuracy: statistics.long_balls_accuracy,
        };
        break;
      case 'discipline':
        categoryStats = {
          yellowCards: statistics.yellow_cards,
          redCards: statistics.red_cards,
          yellow2RedCards: statistics.yellow2red_cards,
          fouls: statistics.fouls,
          wasFouled: statistics.was_fouled,
          offsides: statistics.offsides,
        };
        break;
      default:
        return res
          .status(400)
          .json({
            error:
              'Invalid category. Use: attacking, defending, passing, discipline',
          });
    }

    res.json(categoryStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    const statistics = await Statistics.findOneAndDelete({ team_id: id });
    if (!statistics) {
      return res.status(404).json({ error: 'Statistics not found' });
    }
    res.json({ message: 'Statistics deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createStatistics,
  updateStatistics,
  getStatisticsByTeamId,
  getAllStatistics,
  getStatisticsSummary,
  getTopTeamsByStat,
  getTeamComparison,
  getTeamStatsByCategory,
  deleteStatistics,
};
