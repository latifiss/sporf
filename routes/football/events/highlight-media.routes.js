const express = require('express');
const router = express.Router();
const mediaController = require('../../../controllers/football/events/highlight-media.controller');

router.get('/', mediaController.getAllMedia);
router.get('/key-highlights', mediaController.getKeyHighlights);
router.get('/livestreams', mediaController.getLivestreams);
router.get('/search/:term', mediaController.searchMedia);

router.get(
  '/by-competition/:competitionId',
  mediaController.getMediaByCompetitionId
);
router.get(
  '/by-competition-name/:competitionName',
  mediaController.getMediaByCompetitionName
);
router.get('/by-match/:matchId', mediaController.getMediaByMatchId);
router.get('/by-team/:teamName', mediaController.getMediaByTeam);

router.get(
  '/key-highlights/:competitionId',
  mediaController.getKeyHighlightsByCompetition
);
router.get(
  '/livestreams/:competitionId',
  mediaController.getLivestreamsByCompetition
);

router.get('/media-id/:mediaId', mediaController.getMediaByMediaId);
router.get('/:id', mediaController.getMediaById);

router.post('/', mediaController.createMedia);
router.put('/:id', mediaController.updateMedia);
router.delete('/:id', mediaController.deleteMedia);

module.exports = router;
