const highlightHandlers = (() => {
  const exports = {};
  const { Highlight } = require('../../../models/football/events/highlights.model');

exports.getHighlightById = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findById(id);

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: highlight,
      message: 'Highlight retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlight:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlight',
    });
  }
};

exports.getHighlightsByEventId = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const highlights = await Highlight.find({ sport_event_id });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlights by event:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlights',
    });
  }
};

exports.getHighlightsByEventIds = async (req, res) => {
  try {
    const { sport_event_ids } = req.body;

    if (!sport_event_ids || !Array.isArray(sport_event_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'sport_event_ids must be an array',
      });
    }

    const highlights = await Highlight.find({
      sport_event_id: { $in: sport_event_ids },
    });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlights by event ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlights',
    });
  }
};

exports.upsertHighlight = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existingHighlight = await Highlight.findById(id);

    let result;
    if (existingHighlight) {
      result = await Highlight.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new Highlight(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingHighlight
        ? 'Highlight updated successfully'
        : 'Highlight created successfully',
    });
  } catch (error) {
    console.error('Error upserting highlight:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate highlight ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving highlight',
    });
  }
};

exports.createHighlight = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existing = await Highlight.findById(id);
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Highlight with this ID already exists',
      });
    }

    const highlight = new Highlight(req.body);
    await highlight.save();

    res.status(201).json({
      code: 1,
      data: highlight,
      message: 'Highlight created successfully',
    });
  } catch (error) {
    console.error('Error creating highlight:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate highlight ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating highlight',
    });
  }
};

exports.updateHighlight = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
      upsert: false,
    });

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: highlight,
      message: 'Highlight updated successfully',
    });
  } catch (error) {
    console.error('Error updating highlight:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error updating highlight',
    });
  }
};

exports.deleteHighlight = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findByIdAndDelete(id);

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Highlight deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting highlight:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting highlight',
    });
  }
};

exports.searchHighlights = async (req, res) => {
  try {
    const { query, team, competition, locale } = req.query;
    let searchQuery = {};

    if (query) {
      searchQuery.$or = [
        { title: { $regex: query, $options: 'i' } },
        { subtitle: { $regex: query, $options: 'i' } },
      ];
    }

    if (team) {
      searchQuery.title = { $regex: team, $options: 'i' };
    }

    if (competition) {
      searchQuery.title = { $regex: competition, $options: 'i' };
    }

    if (locale) {
      searchQuery.locale = locale;
    }

    const highlights = await Highlight.find(searchQuery);

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights search completed',
    });
  } catch (error) {
    console.error('Error searching highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching highlights',
    });
  }
};

exports.getRecentHighlights = async (req, res) => {
  try {
    const { limit = 20, days = 7 } = req.query;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

    const highlights = await Highlight.find({
      createdAt: { $gte: cutoffDate },
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Recent highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting recent highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving recent highlights',
    });
  }
};

exports.getHighlightsByTeam = async (req, res) => {
  try {
    const { team } = req.params;

    const highlights = await Highlight.find({
      $or: [
        { title: { $regex: team, $options: 'i' } },
        { subtitle: { $regex: team, $options: 'i' } },
      ],
    });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Team highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting team highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team highlights',
    });
  }
};

exports.getHighlightsByLocale = async (req, res) => {
  try {
    const { locale } = req.params;

    const highlights = await Highlight.find({ locale });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Locale highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting locale highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving locale highlights',
    });
  }
};

exports.bulkUpsertHighlights = async (req, res) => {
  try {
    const { records } = req.body;

    if (!records || !Array.isArray(records)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'records must be an array',
      });
    }

    const operations = [];
    const results = [];
    const errors = [];

    for (const record of records) {
      if (!record.id) {
        errors.push({ record, error: 'id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { _id: record.id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await Highlight.bulkWrite(operations, {
        ordered: false,
      });
      results.push(bulkResult);
    }

    res.status(200).json({
      code: 1,
      data: {
        results,
        errors,
        total_processed: operations.length,
        total_errors: errors.length,
      },
      message: 'Bulk highlight operation completed',
    });
  } catch (error) {
    console.error('Error in bulk highlight upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk highlight operation',
    });
  }
};

  return exports;
})();

const mediaHandlers = (() => {
  const exports = {};
  const { Media } = require('../../../models/football/events/highlights.model');
  const { Match } = require('../../../models/football/events/event.model');
const { Match } = require('../../../models/football/events/event.model');

exports.getAllMedia = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    if (req.query.competition_id) {
      query.competition_id = parseInt(req.query.competition_id);
    }

    if (req.query.competition_name) {
      query.competition_name = {
        $regex: req.query.competition_name,
        $options: 'i',
      };
    }

    if (req.query.match_id) {
      query.match_id = req.query.match_id;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { subtitle: { $regex: req.query.search, $options: 'i' } },
        { competition_name: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaById = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    res.status(200).json({
      success: true,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaByMediaId = async (req, res) => {
  try {
    const media = await Media.findOne({ media_id: req.params.mediaId });

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    res.status(200).json({
      success: true,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.createMedia = async (req, res) => {
  try {
    const existingMedia = await Media.findOne({ media_id: req.body.media_id });
    if (existingMedia) {
      return res.status(400).json({
        success: false,
        message: 'Media ID already exists',
      });
    }

    if (req.body.match_id) {
      const match = await Match.findOne({ match_id: req.body.match_id });

      if (match) {
        req.body.competition_id = match.competition_id;
        req.body.competition_name = match.competition_name;
      }
    }

    const media = await Media.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Media created successfully',
      data: media,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.updateMedia = async (req, res) => {
  try {
    let media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    if (req.body.media_id && req.body.media_id !== media.media_id) {
      const existingMedia = await Media.findOne({
        media_id: req.body.media_id,
      });
      if (existingMedia) {
        return res.status(400).json({
          success: false,
          message: 'Media ID already exists',
        });
      }
    }

    if (req.body.match_id && req.body.match_id !== media.match_id) {
      const match = await Match.findOne({ match_id: req.body.match_id });

      if (match) {
        req.body.competition_id = match.competition_id;
        req.body.competition_name = match.competition_name;
      }
    }

    media = await Media.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Media updated successfully',
      data: media,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.deleteMedia = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    await media.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Media deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getKeyHighlights = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { key_highlight: 'Yes' };

    if (req.query.competition_id) {
      query.competition_id = parseInt(req.query.competition_id);
    }

    if (req.query.competition_name) {
      query.competition_name = {
        $regex: req.query.competition_name,
        $options: 'i',
      };
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getLivestreams = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { livestream: 'Yes' };

    if (req.query.competition_id) {
      query.competition_id = parseInt(req.query.competition_id);
    }

    if (req.query.competition_name) {
      query.competition_name = {
        $regex: req.query.competition_name,
        $options: 'i',
      };
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaByCompetitionId = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const competitionId = parseInt(req.params.competitionId);

    const query = { competition_id: competitionId };

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { subtitle: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaByCompetitionName = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const competitionName = req.params.competitionName;

    const query = {
      competition_name: { $regex: competitionName, $options: 'i' },
    };

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { subtitle: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaByMatchId = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const matchId = req.params.matchId;

    const query = { match_id: matchId };

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getMediaByTeam = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const teamName = req.params.teamName;

    const query = {
      $or: [
        { title: { $regex: teamName, $options: 'i' } },
        { subtitle: { $regex: teamName, $options: 'i' } },
      ],
    };

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    if (req.query.competition_id) {
      query.competition_id = parseInt(req.query.competition_id);
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getKeyHighlightsByCompetition = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const competitionId = parseInt(req.params.competitionId);

    const query = {
      key_highlight: 'Yes',
      competition_id: competitionId,
    };

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getLivestreamsByCompetition = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const competitionId = parseInt(req.params.competitionId);

    const query = {
      livestream: 'Yes',
      competition_id: competitionId,
    };

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.searchMedia = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const searchTerm = req.params.term;

    const query = {
      $or: [
        { title: { $regex: searchTerm, $options: 'i' } },
        { subtitle: { $regex: searchTerm, $options: 'i' } },
        { competition_name: { $regex: searchTerm, $options: 'i' } },
      ],
    };

    if (req.query.key_highlight) {
      query.key_highlight = req.query.key_highlight;
    }

    if (req.query.livestream) {
      query.livestream = req.query.livestream;
    }

    if (req.query.competition_id) {
      query.competition_id = parseInt(req.query.competition_id);
    }

    const media = await Media.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Media.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: media.length,
      page,
      totalPages,
      total,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

  return exports;
})();

module.exports = { ...highlightHandlers, ...mediaHandlers };
