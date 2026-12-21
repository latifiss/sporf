const Standing = require('../../../../models/basketball/competitions/standings/standing.model');

const createStanding = async (req, res) => {
  try {
    const { code, data, message, season, league } = req.body;

    if (!code || !data) {
      return res.status(400).json({
        success: false,
        message: 'Code and data are required fields',
      });
    }

    const standingData = {
      code,
      data,
      message: message || '',
      lastUpdated: new Date(),
      season: season || '2023-2024',
      league: league || 'NBA',
    };

    const existingStanding = await Standing.findOne({
      'data.standings.id': data.standings?.[0]?.id,
      season: standingData.season,
      league: standingData.league,
    });

    if (existingStanding) {
      return res.status(409).json({
        success: false,
        message: 'Standing already exists for this season and league',
        data: existingStanding,
      });
    }

    const standing = new Standing(standingData);
    await standing.save();

    res.status(201).json({
      success: true,
      message: 'Standing created successfully',
      data: standing,
    });
  } catch (error) {
    console.error('Error creating standing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create standing',
      error: error.message,
    });
  }
};

const updateStanding = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, data, message, season, league } = req.body;

    const updateData = {
      code,
      data,
      message: message || '',
      lastUpdated: new Date(),
    };

    if (season) updateData.season = season;
    if (league) updateData.league = league;

    const updatedStanding = await Standing.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedStanding) {
      return res.status(404).json({
        success: false,
        message: 'Standing not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Standing updated successfully',
      data: updatedStanding,
    });
  } catch (error) {
    console.error('Error updating standing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update standing',
      error: error.message,
    });
  }
};

const getStandingById = async (req, res) => {
  try {
    const { id } = req.params;

    const standing = await Standing.findById(id);

    if (!standing) {
      return res.status(404).json({
        success: false,
        message: 'Standing not found',
      });
    }

    res.status(200).json({
      success: true,
      data: standing,
    });
  } catch (error) {
    console.error('Error fetching standing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch standing',
      error: error.message,
    });
  }
};

const getAllStandings = async (req, res) => {
  try {
    const { season, league, page = 1, limit = 10 } = req.query;

    const query = {};
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.find(query)
      .sort({ lastUpdated: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Standing.countDocuments(query);

    res.status(200).json({
      success: true,
      data: standings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching standings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch standings',
      error: error.message,
    });
  }
};

const getStandingsByStage = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { season, league } = req.query;

    const query = { 'data.stages.id': stageId };
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.find(query).sort({ lastUpdated: -1 });

    res.status(200).json({
      success: true,
      data: standings,
    });
  } catch (error) {
    console.error('Error fetching standings by stage:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch standings by stage',
      error: error.message,
    });
  }
};

const getStandingsByGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { season, league } = req.query;

    const query = { 'data.standings.id': groupId };
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.findOne(query);

    if (!standings) {
      return res.status(404).json({
        success: false,
        message: 'Standings group not found',
      });
    }

    res.status(200).json({
      success: true,
      data: standings,
    });
  } catch (error) {
    console.error('Error fetching standings by group:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch standings by group',
      error: error.message,
    });
  }
};

const getStandingsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { season, league } = req.query;

    const query = { 'data.standings.rows.team.id': teamId };
    if (season) query.season = season;
    if (league) query.league = league;

    const standings = await Standing.find(query);

    const teamStandings = standings
      .map((standing) => {
        const teamData = [];
        standing.data.standings.forEach((group) => {
          group.rows.forEach((row) => {
            if (row.team.id === teamId) {
              teamData.push({
                groupId: group.id,
                groupName: group.name,
                stageId: row.stage_id,
                position: row.position,
                matches: row.matches,
                wins: row.wins,
                losses: row.losses,
                streak: row.streak,
                season: standing.season,
                league: standing.league,
              });
            }
          });
        });
        return teamData;
      })
      .flat();

    res.status(200).json({
      success: true,
      data: teamStandings,
    });
  } catch (error) {
    console.error('Error fetching standings by team:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch standings by team',
      error: error.message,
    });
  }
};

const deleteStanding = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedStanding = await Standing.findByIdAndDelete(id);

    if (!deletedStanding) {
      return res.status(404).json({
        success: false,
        message: 'Standing not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Standing deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting standing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete standing',
      error: error.message,
    });
  }
};

const upsertStanding = async (req, res) => {
  try {
    const { code, data, message, season, league } = req.body;

    if (!code || !data) {
      return res.status(400).json({
        success: false,
        message: 'Code and data are required fields',
      });
    }

    const standingData = {
      code,
      data,
      message: message || '',
      lastUpdated: new Date(),
      season: season || '2023-2024',
      league: league || 'NBA',
    };

    const firstStandingGroupId = data.standings?.[0]?.id;

    if (firstStandingGroupId) {
      const existingStanding = await Standing.findOne({
        'data.standings.id': firstStandingGroupId,
        season: standingData.season,
        league: standingData.league,
      });

      if (existingStanding) {
        const updatedStanding = await Standing.findByIdAndUpdate(
          existingStanding._id,
          standingData,
          { new: true, runValidators: true }
        );

        return res.status(200).json({
          success: true,
          message: 'Standing updated successfully',
          data: updatedStanding,
        });
      }
    }

    const newStanding = new Standing(standingData);
    await newStanding.save();

    res.status(201).json({
      success: true,
      message: 'Standing created successfully',
      data: newStanding,
    });
  } catch (error) {
    console.error('Error upserting standing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upsert standing',
      error: error.message,
    });
  }
};

module.exports = {
  createStanding,
  updateStanding,
  getStandingById,
  getAllStandings,
  getStandingsByStage,
  getStandingsByGroup,
  getStandingsByTeam,
  deleteStanding,
  upsertStanding,
};
