const Media = require('../../../models/football/events/highlight-media.model');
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
