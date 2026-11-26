const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth.middleware');
const { sanitizeUser } = require('../models/user.model');
const { getExploreTracks, getTracksForMood } = require('../services/music.service');

function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

router.get('/', optionalAuth, async (req, res) => {
  const user = req.user ? sanitizeUser(req.user) : null;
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
    initialMood,
    safeJsonForScript
  });
});

module.exports = router;
