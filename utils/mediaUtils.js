const Media = require('../models/football/media.model');
const { Match } = require('../models/football/match.model');

exports.enrichMediaWithMatchData = async (matchId) => {
  try {
    const match = await Match.findOne({ match_id: matchId });

    if (!match) {
      return null;
    }

    return {
      competition_id: match.competition_id,
      competition_name: match.competition_name,
      home_team_id: match.home_team_id,
      home_team_name: match.home_team_name,
      away_team_id: match.away_team_id,
      away_team_name: match.away_team_name,
    };
  } catch (error) {
    console.error('Error enriching media with match data:', error);
    return null;
  }
};

exports.bulkUpdateMediaCompetitions = async () => {
  try {
    const mediaWithoutCompetition = await Media.find({
      $or: [
        { competition_id: { $exists: false } },
        { competition_id: null },
        { competition_name: { $exists: false } },
        { competition_name: null },
      ],
      match_id: { $exists: true, $ne: null },
    });

    let updatedCount = 0;

    for (const mediaItem of mediaWithoutCompetition) {
      const matchData = await exports.enrichMediaWithMatchData(
        mediaItem.match_id
      );

      if (matchData) {
        await Media.findByIdAndUpdate(mediaItem._id, {
          competition_id: matchData.competition_id,
          competition_name: matchData.competition_name,
        });
        updatedCount++;
      }
    }

    return {
      success: true,
      updatedCount,
      totalProcessed: mediaWithoutCompetition.length,
    };
  } catch (error) {
    console.error('Error in bulk update:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};
