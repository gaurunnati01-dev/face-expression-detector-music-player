/**
 * AURA MUSIC ENGINE — DIRECT HD MUSIC STREAMING
 * Uses high-fidelity, open streaming CDN with decrypted 160kbps/320kbps AAC audio.
 * Delivers full, crystal-clear song playback for Bollywood, Punjabi, Lofi, Devotional, and all Indian music.
 * No API keys, no Spotify Premium barriers, 100% reliable full song streaming.
 */

const https = require('https');
const CryptoJS = require('crypto-js');

// ─── DES Decryption Key for Saavn Media Streams ──────────────────────────────
const DES_KEY = CryptoJS.enc.Utf8.parse('38346591');

function decryptMediaUrl(encUrl) {
  if (!encUrl || typeof encUrl !== 'string') return null;
  try {
    const cipherParams = { ciphertext: CryptoJS.enc.Base64.parse(encUrl.trim()) };
    const decrypted = CryptoJS.DES.decrypt(cipherParams, DES_KEY, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7
    });
    const url = decrypted.toString(CryptoJS.enc.Utf8).trim();
    if (!url || !url.startsWith('http')) return null;
    // Upgrade 96kbps to 160kbps HD audio stream
    return url.replace('_96.mp4', '_160.mp4');
  } catch (err) {
    return null;
  }
}

// ─── In-memory Cache ──────────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function fromCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.ts > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return item.data;
}

function toCache(key, data) {
  cache.set(key, { ts: Date.now(), data });
  if (cache.size > 500) {
    cache.delete(cache.keys().next().value);
  }
}

// ─── Helper: HTTP GET Request ────────────────────────────────────────────────
function httpGet(options) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          reject(new Error('JSON parse error: ' + raw.slice(0, 100)));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    req.end();
  });
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

// ─── Format raw song result into Aura standard track ──────────────────────────
function formatTrack(raw, mood = null) {
  if (!raw) return null;
  const moreInfo = raw.more_info || {};

  // Decrypt the media stream URL
  const encMedia = moreInfo.encrypted_media_url;
  const audioUrl = decryptMediaUrl(encMedia);
  if (!audioUrl) return null;

  // Upgrade image resolution from 50x50/150x150 to 500x500 HD
  let cover = raw.image || moreInfo.image || '';
  if (cover) {
    cover = cover.replace(/50x50/g, '500x500').replace(/150x150/g, '500x500');
  } else {
    cover = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format';
  }

  // Clean artist names
  const artist = decodeHtmlEntities(
    moreInfo.artistMap?.primary_artists?.map(a => a.name).join(', ') ||
    moreInfo.music ||
    raw.subtitle ||
    'Artist'
  );

  const title = decodeHtmlEntities(raw.title || 'Unknown Title');
  const album = decodeHtmlEntities(moreInfo.album || 'Single');
  const duration = parseInt(moreInfo.duration, 10) || 180;

  return {
    id: String(raw.id || `track_${Date.now()}`),
    trackId: raw.id,
    title,
    artist,
    album,
    genre: raw.language ? `${raw.language.toUpperCase()} Music` : 'Music',
    duration,
    cover,
    audioUrl, // Direct, full HD AAC streaming URL
    vibeTag: album ? `${album} · ${artist.split(',')[0]}` : 'Aura Music',
    isLiveStream: false,
    hasPreview: true,
    mood: mood || null
  };
}

// ─── Primary Search Function ──────────────────────────────────────────────────
async function searchMusic(query, limit = 30) {
  if (!query || !query.trim()) return [];
  const cleanQ = query.trim();
  const key = `search:${cleanQ.toLowerCase()}:${limit}`;
  const hit = fromCache(key);
  if (hit) return hit;

  try {
    const encodedQ = encodeURIComponent(cleanQ);
    const path = `/api.php?__call=search.getResults&_format=json&_marker=0&api_version=4&ctx=web6dot0&q=${encodedQ}&n=${Math.min(limit, 50)}&p=1`;

    const res = await httpGet({
      hostname: 'www.jiosaavn.com',
      path,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const results = (res.body?.results || [])
      .map(r => formatTrack(r))
      .filter(Boolean);

    toCache(key, results);
    return results;
  } catch (err) {
    console.warn(`Search error for "${query}":`, err.message);
    return [];
  }
}

// ─── Resolve Playable URL for any Track ───────────────────────────────────────
async function resolvePreview(title, artist) {
  if (!title) return null;
  const key = `resolve:${title}:${artist}`.toLowerCase();
  const hit = fromCache(key);
  if (hit) return hit;

  try {
    const q = `${title} ${artist || ''}`.trim();
    const tracks = await searchMusic(q, 5);
    if (tracks.length > 0) {
      const match = tracks[0];
      toCache(key, match);
      return match;
    }
  } catch (err) {
    console.warn(`Resolve error for "${title}":`, err.message);
  }
  return null;
}

// ─── Mood Discovery Queries ───────────────────────────────────────────────────
const moodQueries = {
  happy: [
    'Hindi party dance hits',
    'Bollywood upbeat hits',
    'Arijit Singh happy hits',
    'Punjabi party dance hits'
  ],
  sad: [
    'Arijit Singh sad hits',
    'Hindi sad romantic songs',
    'Hamari Adhuri Kahani sad songs',
    'Bollywood heartbreak songs'
  ],
  neutral: [
    'Hindi lofi chill beats',
    'Bollywood acoustic chill',
    'Hindi indie acoustic',
    'Indian instrumental flute'
  ],
  surprised: [
    'Punjabi dance hits',
    'Bollywood club remix party',
    'Hindi high energy dance',
    'Badshah dance party hits'
  ],
  angry: [
    'Hindi rap hip hop',
    'Gully Boy rap songs',
    'Desi hip hop aggressive',
    'Indian rock Hindi'
  ],
  fear: [
    'Hindi meditation peaceful',
    'Indian ambient peaceful flute',
    'Om mantra peaceful meditation'
  ],
  disgusted: [
    'Hindi acoustic chill',
    'Bollywood positive acoustic',
    'Indie Hindi happy vibes'
  ],
  devotional: [
    'Hanuman Chalisa',
    'Shri Ram Bhajan',
    'Shiv Tandav Stotram',
    'Achyutam Keshavam',
    'Radhe Krishna Bhajan'
  ]
};

async function getTracksForMood(mood, limit = 30) {
  const list = moodQueries[mood] || moodQueries.neutral;
  let tracks = [];
  const shuffled = [...list].sort(() => Math.random() - 0.5);
  for (const q of shuffled) {
    tracks = await searchMusic(q, limit);
    if (tracks.length > 0) break;
  }
  if (tracks.length === 0) {
    tracks = await searchMusic('Hanuman Chalisa', limit);
  }
  if (tracks.length === 0) {
    const { getSongsForMood } = require('../models/music.data');
    return getSongsForMood(mood);
  }
  return tracks.map(t => ({ ...t, mood }));
}

// ─── Explore Categories ───────────────────────────────────────────────────────
const exploreCategories = {
  trending:   'Top Bollywood Hindi hits 2024',
  bollywood:  'Bollywood Hindi popular movie songs',
  punjabi:    'Punjabi pop hits',
  lofi:       'Bollywood Lofi',
  romantic:   'Arijit Singh romantic',
  party:      'Party Dance Hindi',
  indie:      'Indie Hindi',
  classical:  'Sufi songs',
  workout:    'Gym Workout Hindi',
  devotional: 'Hanuman Chalisa'
};

async function getExploreTracks(category = 'trending', limit = 30) {
  const q = exploreCategories[category] || exploreCategories.trending;
  return await searchMusic(q, limit);
}

module.exports = {
  searchMusic,
  resolvePreview,
  getTracksForMood,
  getExploreTracks,
  exploreCategories
};
