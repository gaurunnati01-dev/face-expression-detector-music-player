const express = require('express');
const router = express.Router();
const musicController = require('../controllers/music.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

router.get('/songs', musicController.getAllSongs);
router.get('/search', musicController.searchSongs);
router.get('/explore', musicController.exploreCategory);
router.get('/preview', musicController.resolveTrackPreview);
router.get('/mood/:mood', musicController.getByMood);
router.post('/detect-log', optionalAuth, musicController.logEmotion);
router.get('/analytics', optionalAuth, musicController.getAnalytics);
router.post('/favorite', optionalAuth, musicController.toggleFavorite);
router.get('/playlists', optionalAuth, musicController.getPlaylists);
router.post('/playlists', optionalAuth, musicController.createPlaylist);

module.exports = router;
