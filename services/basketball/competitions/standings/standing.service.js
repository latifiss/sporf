const Standing = require('../../../../models/basketball/competitions/standings/standing.model');

class StandingService {
  static async createOrUpdateStanding(data, season, league) {
    const existingStanding = await Standing.findOne({
      'data.standings.id': data.data.standings?.[0]?.id,
      season: season || '2023-2024',
      league: league || 'NBA',
    });

    const standingData = {
      ...data,
      lastUpdated: new Date(),
      season: season || '2023-2024',
      league: league || 'NBA',
    };

    if (existingStanding) {
      return await Standing.findByIdAndUpdate(
        existingStanding._id,
        standingData,
        { new: true, runValidators: true }
      );
    }

    const newStanding = new Standing(standingData);
    return await newStanding.save();
  }

  static async getLatestStandings(season, league, limit = 10) {
    const query = {};
    if (season) query.season = season;
    if (league) query.league = league;

    return await Standing.find(query).sort({ lastUpdated: -1 }).limit(limit);
  }

  static async getTeamPerformance(teamId, season, league) {
    const query = { 'data.standings.rows.team.id': teamId };
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.find(query).sort({ lastUpdated: -1 });

    const performance = standings
      .map((standing) => {
        const teamStats = [];
        standing.data.standings.forEach((group) => {
          const teamRow = group.rows.find((row) => row.team.id === teamId);
          if (teamRow) {
            teamStats.push({
              season: standing.season,
              league: standing.league,
              groupName: group.name,
              position: teamRow.position,
              matches: teamRow.matches,
              wins: teamRow.wins,
              losses: teamRow.losses,
              winPercentage: ((teamRow.wins / teamRow.matches) * 100).toFixed(
                2
              ),
              streak: teamRow.streak,
              lastUpdated: standing.lastUpdated,
            });
          }
        });
        return teamStats;
      })
      .flat();

    return performance;
  }

  static async getStandingsSummary(season, league) {
    const query = {};
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.find(query).sort({ lastUpdated: -1 });

    const summary = {
      totalDocuments: standings.length,
      seasons: [...new Set(standings.map((s) => s.season))],
      leagues: [...new Set(standings.map((s) => s.league))],
      latestUpdate: standings[0]?.lastUpdated || null,
      groups: {},
    };

    standings.forEach((standing) => {
      standing.data.standings.forEach((group) => {
        if (!summary.groups[group.name]) {
          summary.groups[group.name] = {
            count: 0,
            teams: new Set(),
            latestUpdate: standing.lastUpdated,
          };
        }
        summary.groups[group.name].count++;
        group.rows.forEach((row) => {
          summary.groups[group.name].teams.add(row.team.name);
        });
      });
    });

    Object.keys(summary.groups).forEach((key) => {
      summary.groups[key].teams = Array.from(summary.groups[key].teams);
    });

    return summary;
  }
}

module.exports = StandingService;
