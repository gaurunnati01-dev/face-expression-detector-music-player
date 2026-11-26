const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth.middleware');
const { HistoryRepository } = require('../models/history.model');
const { getExploreTracks, getTracksForMood } = require('../services/music.service');

router.get('/', optionalAuth, async (req, res) => {
  const user = req.user || null;
  const initialMood = user?.preferences?.defaultMood || 'happy';

  // Fetch real tracks for initial render — trending Bollywood
  let catalog = [];
  let initialSongs = [];
  try {
    catalog = await getExploreTracks('trending', 30);
    initialSongs = await getTracksForMood(initialMood, 6);
    if (initialSongs.length === 0) initialSongs = catalog.slice(0, 6);
  } catch (err) {
    console.warn('Initial music fetch failed:', err.message);
    catalog = [];
    initialSongs = [];
  }

  res.render('index', {
    user,
    catalog,
    initialSongs,
    initialMood
  });
});

module.exports = router;
