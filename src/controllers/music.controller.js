const { musicCatalog, getSongsForMood: getLocalSongs } = require('../models/music.data');
const { searchMusic, getTracksForMood, getExploreTracks } = require('../services/music.service');
const { HistoryRepository } = require('../models/history.model');
const { PlaylistRepository } = require('../models/playlist.model');
const { UserRepository } = require('../models/user.model');
const { generateMoodDJCommentary } = require('../services/ai.service');

// Search songs with real HD streaming tracks
async function searchSongs(req, res) {
  const query = req.query.q || req.query.query || '';
  const limit = parseInt(req.query.limit, 10) || 30;

  if (!query.trim()) {
    const songs = await getExploreTracks('trending', limit);
    return res.json({ success: true, count: songs.length, songs });
  }

  try {
    const results = await searchMusic(query, limit);
    return res.json({ success: true, count: results.length, query, songs: results });
  } catch (err) {
    console.error('Search error:', err);
    return res.status(500).json({ success: false, message: 'Search failed.' });
  }
}

// Explore by artist or trending category
async function exploreCategory(req, res) {
  const category = req.query.category || 'trending';
  const limit = parseInt(req.query.limit, 10) || 30;

  try {
    const songs = await getExploreTracks(category, limit);
    return res.json({ success: true, category, count: songs.length, songs });
  } catch (err) {
    console.error('Explore error:', err);
    return res.status(500).json({ success: false, message: 'Explore failed.' });
  }
}

// Get all songs (initial load & browse)
async function getAllSongs(req, res) {
  try {
    const songs = await getExploreTracks('trending', 30);
    return res.json({ success: true, count: songs.length, songs });
  } catch (err) {
    return res.json({ success: true, count: musicCatalog.length, songs: musicCatalog });
  }
}

// Get songs matching a specific mood (live API powered)
async function getByMood(req, res) {
  const mood = req.params.mood || 'neutral';
  try {
    const songs = await getTracksForMood(mood, 30);
    return res.json({ success: true, mood, count: songs.length, songs });
  } catch (err) {
    const local = getLocalSongs(mood);
    return res.json({ success: true, mood, count: local.length, songs: local });
  }
}

// Log an emotion detection event
async function logEmotion(req, res) {
  const { emotion, confidence, songTitle, artist, songId } = req.body;
  const userId = req.user ? String(req.user._id) : 'guest';

  try {
    const historyItem = await HistoryRepository.logDetection({
      userId,
      emotion: emotion || 'neutral',
      confidence: confidence || 0.8,
      songTitle,
      artist,
      songId
    });

    // Run AI commentary and mood track search in parallel for sub-300ms response
    const [commentary, recommendedSongs] = await Promise.all([
      generateMoodDJCommentary(emotion, confidence).catch((e) => {
        console.warn("DJ Commentary error:", e.message);
        return `Tuning into your ${emotion} frequency.`;
      }),
      getTracksForMood(emotion, 25).catch((e) => {
        console.warn("Mood tracks error:", e.message);
        return getLocalSongs(emotion);
      })
    ]);

    return res.json({
      success: true,
      logged: historyItem,
      commentary,
      recommendedSongs
    });
  } catch (err) {
    console.error("Log emotion error:", err);
    return res.status(500).json({ success: false, message: 'Failed to log emotion.' });
  }
}

// Get mood analytics
async function getAnalytics(req, res) {
  const userId = req.user ? String(req.user._id) : 'guest';
  try {
    const stats = await HistoryRepository.getEmotionStats(userId);
    const recent = await HistoryRepository.getRecent(userId, 15);
    return res.json({ success: true, stats, recent });
  } catch (err) {
    console.error("Analytics error:", err);
    return res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
}

// Toggle favorite
async function toggleFavorite(req, res) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please sign in to save favorites.' });
  }
  const { songId } = req.body;
  try {
    const favorites = await UserRepository.toggleFavorite(req.user._id, songId);
    return res.json({ success: true, favorites });
  } catch (err) {
    console.error("Favorite toggle error:", err);
    return res.status(500).json({ success: false, message: 'Failed to toggle favorite.' });
  }
}

// Get user playlists
async function getPlaylists(req, res) {
  const userId = req.user ? String(req.user._id) : 'guest';
  try {
    const playlists = await PlaylistRepository.getUserPlaylists(userId);
    return res.json({ success: true, playlists });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch playlists.' });
  }
}

// Create custom playlist
async function createPlaylist(req, res) {
  const userId = req.user ? String(req.user._id) : 'guest';
  const { name, description, mood, songs } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Playlist name is required.' });
  }

  try {
    const pl = await PlaylistRepository.createPlaylist({
      userId,
      name,
      description: description || '',
      mood: mood || 'all',
      songs: songs || []
    });
    return res.json({ success: true, playlist: pl });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create playlist.' });
  }
}

// Resolve real iTunes preview URL for a specific song title + artist
async function resolveTrackPreview(req, res) {
  const { title, artist } = req.query;
  if (!title) {
    return res.status(400).json({ success: false, message: 'title query parameter is required.' });
  }
  try {
    const { resolvePreview } = require('../services/music.service');
    const track = await resolvePreview(title, artist || '');
    if (!track) {
      return res.json({ success: false, message: 'No preview found for this track.' });
    }
    return res.json({ success: true, track });
  } catch (err) {
    console.error('Preview resolve error:', err);
    return res.status(500).json({ success: false, message: 'Preview lookup failed.' });
  }
}

module.exports = {
  searchSongs,
  exploreCategory,
  getAllSongs,
  getByMood,
  logEmotion,
  getAnalytics,
  toggleFavorite,
  getPlaylists,
  createPlaylist,
  resolveTrackPreview
};
