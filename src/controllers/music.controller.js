const { musicCatalog, getSongsForMood: getLocalSongs } = require('../models/music.data');
const { searchMusic, getTracksForMood, getExploreTracks } = require('../services/music.service');
const { HistoryRepository } = require('../models/history.model');
const { PlaylistRepository } = require('../models/playlist.model');
const { UserRepository } = require('../models/user.model');
const { generateMoodDJCommentary } = require('../services/ai.service');

const ALLOWED_MOODS = new Set([
  'happy', 'sad', 'neutral', 'surprised', 'angry', 'fear', 'disgusted', 'devotional'
]);

function clampLimit(raw, fallback = 30) {
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, 50);
}

// Search songs with real HD streaming tracks
async function searchSongs(req, res) {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q : (typeof req.query.query === 'string' ? req.query.query : '');
  const query = rawQuery.trim().slice(0, 100);
  const limit = clampLimit(req.query.limit, 30);

  if (!query) {
    const songs = await getExploreTracks('trending', limit);
    return res.json({ success: true, count: songs.length, songs });
  }

  try {
    const results = await searchMusic(query, limit);
    return res.json({ success: true, count: results.length, query, songs: results });
  } catch (err) {
    console.error('Search error:', err.message);
    return res.status(500).json({ success: false, message: 'Search failed.' });
  }
}

// Explore by artist or trending category
async function exploreCategory(req, res) {
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 50) : 'trending';
  const limit = clampLimit(req.query.limit, 30);

  try {
    const songs = await getExploreTracks(category, limit);
    return res.json({ success: true, category, count: songs.length, songs });
  } catch (err) {
    console.error('Explore error:', err.message);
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
  const rawMood = typeof req.params.mood === 'string' ? req.params.mood.toLowerCase().trim() : 'neutral';
  const mood = ALLOWED_MOODS.has(rawMood) ? rawMood : 'neutral';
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
  const rawEmotion = typeof req.body.emotion === 'string' ? req.body.emotion.toLowerCase().trim() : 'neutral';
  const emotion = ALLOWED_MOODS.has(rawEmotion) ? rawEmotion : 'neutral';
  const confidence = Math.max(0, Math.min(1, Number(req.body.confidence) || 0.8));
  const songTitle = typeof req.body.songTitle === 'string' ? req.body.songTitle.slice(0, 120) : 'None';
  const artist = typeof req.body.artist === 'string' ? req.body.artist.slice(0, 120) : 'None';
  const songId = typeof req.body.songId === 'string' ? req.body.songId.slice(0, 64) : 'None';

  try {
    // Only persist history for authenticated users (prevents shared guest history leakage)
    const historyItem = req.user
      ? await HistoryRepository.logDetection({
          userId: String(req.user._id),
          emotion,
          confidence,
          songTitle,
          artist,
          songId
        })
      : null;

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
    console.error("Log emotion error:", err.message);
    return res.status(500).json({ success: false, message: 'Failed to log emotion.' });
  }
}

// Get mood analytics (scoped strictly to authenticated user)
async function getAnalytics(req, res) {
  if (!req.user) {
    return res.json({ success: true, stats: [], recent: [] });
  }
  const userId = String(req.user._id);
  try {
    const stats = await HistoryRepository.getEmotionStats(userId);
    const recent = await HistoryRepository.getRecent(userId, 15);
    return res.json({ success: true, stats, recent });
  } catch (err) {
    console.error("Analytics error:", err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
}

// Toggle favorite
async function toggleFavorite(req, res) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please sign in to save favorites.' });
  }
  const { songId } = req.body;
  if (typeof songId !== 'string' || !songId.trim() || songId.length > 100) {
    return res.status(400).json({ success: false, message: 'Valid songId is required.' });
  }
  try {
    const favorites = await UserRepository.toggleFavorite(req.user._id, songId.trim());
    return res.json({ success: true, favorites });
  } catch (err) {
    console.error("Favorite toggle error:", err.message);
    return res.status(500).json({ success: false, message: 'Failed to toggle favorite.' });
  }
}

// Get user playlists (scoped strictly to authenticated user)
async function getPlaylists(req, res) {
  if (!req.user) {
    return res.json({ success: true, playlists: [] });
  }
  const userId = String(req.user._id);
  try {
    const playlists = await PlaylistRepository.getUserPlaylists(userId);
    return res.json({ success: true, playlists });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch playlists.' });
  }
}

// Create custom playlist (requires authenticated user)
async function createPlaylist(req, res) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please sign in to create playlists.' });
  }
  const userId = String(req.user._id);
  const { name, description, mood, songs } = req.body;

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
    return res.status(400).json({ success: false, message: 'Playlist name (1–80 chars) is required.' });
  }

  try {
    const pl = await PlaylistRepository.createPlaylist({
      userId,
      name: name.trim(),
      description: typeof description === 'string' ? description.trim().slice(0, 240) : '',
      mood: typeof mood === 'string' && ALLOWED_MOODS.has(mood) ? mood : 'all',
      songs: Array.isArray(songs) ? songs.slice(0, 100) : []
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
