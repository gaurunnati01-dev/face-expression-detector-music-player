// Comprehensive Music Catalog with extensive Hindi / Bollywood tracks & international anthems
// Featuring Arijit Singh, Neha Kakkar, Tony Kakkar, Yo Yo Honey Singh, Atif Aslam, Badshah, Diljit Dosanjh & more!

const musicCatalog = [
  // =========================================================================
  // 1. ARIJIT SINGH HINDI COLLECTION
  // =========================================================================
  {
    id: "ar-1",
    title: "Kesariya",
    artist: "Arijit Singh",
    album: "Brahmāstra",
    language: "Hindi",
    mood: "happy",
    duration: 268,
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=sunshine-bliss-112194.mp3",
    vibeTag: "Romantic Euphoria & Saffron Glow",
    bpm: 110,
    color: "#f59e0b"
  },
  {
    id: "ar-2",
    title: "Channa Mereya",
    artist: "Arijit Singh",
    album: "Ae Dil Hai Mushkil",
    language: "Hindi",
    mood: "sad",
    duration: 289,
    cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/06/audio_c9796e680a.mp3?filename=sad-piano-ambient-126291.mp3",
    vibeTag: "Heartbreak Anthem & Soulful Strings",
    bpm: 72,
    color: "#3b82f6"
  },
  {
    id: "ar-3",
    title: "Agar Tum Saath Ho",
    artist: "Arijit Singh & Alka Yagnik",
    album: "Tamasha",
    language: "Hindi",
    mood: "sad",
    duration: 341,
    cover: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_03d9203657.mp3?filename=emotional-piano-sad-moment-8980.mp3",
    vibeTag: "Deep Emotional Melancholy & Acoustic Bliss",
    bpm: 68,
    color: "#2563eb"
  },
  {
    id: "ar-4",
    title: "Ilahi",
    artist: "Arijit Singh",
    album: "Yeh Jawaani Hai Deewani",
    language: "Hindi",
    mood: "happy",
    duration: 228,
    cover: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=happy-day-15340.mp3",
    vibeTag: "Wanderlust Energy & Acoustic Joy",
    bpm: 126,
    color: "#eab308"
  },
  {
    id: "ar-5",
    title: "Tum Hi Ho",
    artist: "Arijit Singh",
    album: "Aashiqui 2",
    language: "Hindi",
    mood: "sad",
    duration: 262,
    cover: "https://images.unsplash.com/photo-1482841628122-9080d44bb807?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/02/07/audio_d1e8db30eb.mp3?filename=sad-cinematic-piano-10825.mp3",
    vibeTag: "Timeless Passion & Gentle Rain Piano",
    bpm: 74,
    color: "#1d4ed8"
  },
  {
    id: "ar-6",
    title: "Raabta (Kehte Hain Khuda Ne)",
    artist: "Arijit Singh",
    album: "Agent Vinod",
    language: "Hindi",
    mood: "neutral",
    duration: 243,
    cover: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_c072e507ae.mp3?filename=lofi-study-112191.mp3",
    vibeTag: "Soothing Acoustic & Serene Chemistry",
    bpm: 86,
    color: "#10b981"
  },
  {
    id: "ar-7",
    title: "Apna Bana Le",
    artist: "Arijit Singh",
    album: "Bhediya",
    language: "Hindi",
    mood: "neutral",
    duration: 261,
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3?filename=ambient-piano-amp-strings-10711.mp3",
    vibeTag: "Calm Romance & Whispering Melody",
    bpm: 82,
    color: "#059669"
  },

  // =========================================================================
  // 2. NEHA KAKKAR HINDI COLLECTION
  // =========================================================================
  {
    id: "nk-1",
    title: "Dilbar",
    artist: "Neha Kakkar & Dhvani Bhanushali",
    album: "Satyameva Jayate",
    language: "Hindi",
    mood: "surprised",
    duration: 184,
    cover: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f7772f.mp3?filename=cyberpunk-2099-10701.mp3",
    vibeTag: "Arabic Beats & High-Voltage Dance Drop",
    bpm: 130,
    color: "#c084fc"
  },
  {
    id: "nk-2",
    title: "Aankh Marey",
    artist: "Neha Kakkar, Mika Singh & Kumar Sanu",
    album: "Simmba",
    language: "Hindi",
    mood: "happy",
    duration: 213,
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=tropical-summer-10332.mp3",
    vibeTag: "Blockbuster Desi Party & Unstoppable Grooves",
    bpm: 128,
    color: "#fbbf24"
  },
  {
    id: "nk-3",
    title: "Kala Chashma",
    artist: "Neha Kakkar & Badshah",
    album: "Baar Baar Dekho",
    language: "Hindi",
    mood: "happy",
    duration: 187,
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_24a2c5a004.mp3?filename=powerful-energetic-rock-110034.mp3",
    vibeTag: "Global Viral Punjabi Dance Sensation",
    bpm: 132,
    color: "#f59e0b"
  },
  {
    id: "nk-4",
    title: "Mile Ho Tum (Reprise)",
    artist: "Neha Kakkar & Tony Kakkar",
    album: "Fever",
    language: "Hindi",
    mood: "sad",
    duration: 251,
    cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/06/audio_c9796e680a.mp3?filename=sad-piano-ambient-126291.mp3",
    vibeTag: "Tearful Gratitude & Soft Acoustic Warmth",
    bpm: 70,
    color: "#60a5fa"
  },
  {
    id: "nk-5",
    title: "Garmi",
    artist: "Neha Kakkar & Badshah",
    album: "Street Dancer 3D",
    language: "Hindi",
    mood: "surprised",
    duration: 182,
    cover: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/26/audio_d0c6ff1cbd.mp3?filename=electronic-future-beats-117997.mp3",
    vibeTag: "Electrifying Bass & Sizzling Heat",
    bpm: 136,
    color: "#a855f7"
  },
  {
    id: "nk-6",
    title: "O Saki Saki",
    artist: "Neha Kakkar, Tulsi Kumar & B Praak",
    album: "Batla House",
    language: "Hindi",
    mood: "angry",
    duration: 191,
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/04/audio_33bd95d03a.mp3?filename=sport-rock-workout-126217.mp3",
    vibeTag: "Fierce Dhol Beats & High-Adrenaline Punch",
    bpm: 138,
    color: "#ef4444"
  },

  // =========================================================================
  // 3. TONY KAKKAR HINDI COLLECTION
  // =========================================================================
  {
    id: "tk-1",
    title: "Dheeme Dheeme",
    artist: "Tony Kakkar & Neha Sharma",
    album: "Pati Patni Aur Woh",
    language: "Hindi",
    mood: "surprised",
    duration: 180,
    cover: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f7772f.mp3?filename=cyberpunk-2099-10701.mp3",
    vibeTag: "Infectious Hook & Smooth Reggaeton Bounce",
    bpm: 122,
    color: "#c084fc"
  },
  {
    id: "tk-2",
    title: "Coca Cola Tu",
    artist: "Tony Kakkar",
    album: "Luka Chuppi",
    language: "Hindi",
    mood: "happy",
    duration: 198,
    cover: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=tropical-summer-10332.mp3",
    vibeTag: "Bubbly Summer Pop & Catchy Rhythm",
    bpm: 120,
    color: "#f59e0b"
  },
  {
    id: "tk-3",
    title: "Kurta Pajama",
    artist: "Tony Kakkar",
    album: "Single",
    language: "Hindi",
    mood: "happy",
    duration: 172,
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=happy-day-15340.mp3",
    vibeTag: "Fun Desi Grooves & Viral Hook",
    bpm: 125,
    color: "#eab308"
  },
  {
    id: "tk-4",
    title: "Goa Beach",
    artist: "Tony Kakkar & Neha Kakkar",
    album: "Single",
    language: "Hindi",
    mood: "happy",
    duration: 215,
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=sunshine-bliss-112194.mp3",
    vibeTag: "Sunny Vacation Vibes & Tropical Breeze",
    bpm: 116,
    color: "#fbbf24"
  },
  {
    id: "tk-5",
    title: "Shona Shona",
    artist: "Tony Kakkar & Neha Kakkar",
    album: "Single",
    language: "Hindi",
    mood: "surprised",
    duration: 185,
    cover: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/26/audio_d0c6ff1cbd.mp3?filename=electronic-future-beats-117997.mp3",
    vibeTag: "Playful Romantic Pop & Dancing Synths",
    bpm: 128,
    color: "#a855f7"
  },

  // =========================================================================
  // 4. YO YO HONEY SINGH HINDI COLLECTION
  // =========================================================================
  {
    id: "hs-1",
    title: "Blue Eyes",
    artist: "Yo Yo Honey Singh",
    album: "Single",
    language: "Hindi",
    mood: "angry",
    duration: 220,
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_24a2c5a004.mp3?filename=powerful-energetic-rock-110034.mp3",
    vibeTag: "Iconic Desi Rap Swagger & Heavy Bassline",
    bpm: 130,
    color: "#ef4444"
  },
  {
    id: "hs-2",
    title: "Love Dose",
    artist: "Yo Yo Honey Singh",
    album: "Desi Kalakaar",
    language: "Hindi",
    mood: "surprised",
    duration: 228,
    cover: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f7772f.mp3?filename=cyberpunk-2099-10701.mp3",
    vibeTag: "Smooth R&B Flow & High Roller Confidence",
    bpm: 124,
    color: "#c084fc"
  },
  {
    id: "hs-3",
    title: "Desi Kalakaar",
    artist: "Yo Yo Honey Singh",
    album: "Desi Kalakaar",
    language: "Hindi",
    mood: "angry",
    duration: 259,
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/04/audio_33bd95d03a.mp3?filename=sport-rock-workout-126217.mp3",
    vibeTag: "Hard-Hitting Urban Beats & Electric Synths",
    bpm: 135,
    color: "#dc2626"
  },
  {
    id: "hs-4",
    title: "Brown Rang",
    artist: "Yo Yo Honey Singh",
    album: "International Villager",
    language: "Hindi",
    mood: "angry",
    duration: 179,
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_24a2c5a004.mp3?filename=powerful-energetic-rock-110034.mp3",
    vibeTag: "Unmatched Swagger & Pure Hip-Hop Energy",
    bpm: 128,
    color: "#ef4444"
  },
  {
    id: "hs-5",
    title: "Angreji Beat",
    artist: "Yo Yo Honey Singh & Gippy Grewal",
    album: "Cocktail",
    language: "Hindi",
    mood: "happy",
    duration: 210,
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=tropical-summer-10332.mp3",
    vibeTag: "All-Time Club Banger & High Octane Dance",
    bpm: 130,
    color: "#f59e0b"
  },
  {
    id: "hs-6",
    title: "Dope Shope",
    artist: "Yo Yo Honey Singh & Deep Money",
    album: "International Villager",
    language: "Hindi",
    mood: "angry",
    duration: 188,
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/04/audio_33bd95d03a.mp3?filename=sport-rock-workout-126217.mp3",
    vibeTag: "Bass-Boosted Rage & Heavy Club Drops",
    bpm: 134,
    color: "#dc2626"
  },

  // =========================================================================
  // 5. ATIF ASLAM, BADSHAH, DILJIT DOSANJH & ICONIC HINDI LEGENDS
  // =========================================================================
  {
    id: "ind-1",
    title: "Lover",
    artist: "Diljit Dosanjh",
    album: "MoonChild Era",
    language: "Hindi",
    mood: "happy",
    duration: 201,
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=sunshine-bliss-112194.mp3",
    vibeTag: "Smooth Synthpop & Irresistible Romance",
    bpm: 122,
    color: "#f59e0b"
  },
  {
    id: "ind-2",
    title: "Jeena Jeena",
    artist: "Atif Aslam",
    album: "Badlapur",
    language: "Hindi",
    mood: "neutral",
    duration: 229,
    cover: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_c072e507ae.mp3?filename=lofi-study-112191.mp3",
    vibeTag: "Soul-Stirring Vocals & Velvet Serenity",
    bpm: 78,
    color: "#10b981"
  },
  {
    id: "ind-3",
    title: "Jugnu",
    artist: "Badshah & Nikhita Gandhi",
    album: "Single",
    language: "Hindi",
    mood: "surprised",
    duration: 232,
    cover: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/26/audio_d0c6ff1cbd.mp3?filename=electronic-future-beats-117997.mp3",
    vibeTag: "Retro Synth Funk & Sparkling Night Vibe",
    bpm: 126,
    color: "#c084fc"
  },
  {
    id: "ind-4",
    title: "Kasoor",
    artist: "Prateek Kuhad",
    album: "Single",
    language: "Hindi",
    mood: "neutral",
    duration: 197,
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3?filename=ambient-piano-amp-strings-10711.mp3",
    vibeTag: "Gentle Acoustic Strumming & Pure Nostalgia",
    bpm: 80,
    color: "#34d399"
  },
  {
    id: "ind-5",
    title: "Lut Gaye",
    artist: "Jubin Nautiyal",
    album: "Single",
    language: "Hindi",
    mood: "sad",
    duration: 228,
    cover: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_03d9203657.mp3?filename=emotional-piano-sad-moment-8980.mp3",
    vibeTag: "Dramatic Devotion & Poetic Melancholy",
    bpm: 76,
    color: "#3b82f6"
  },
  {
    id: "ind-6",
    title: "Kun Faya Kun",
    artist: "A.R. Rahman, Javed Ali & Mohit Chauhan",
    album: "Rockstar",
    language: "Hindi",
    mood: "neutral",
    duration: 473,
    cover: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3?filename=ambient-piano-amp-strings-10711.mp3",
    vibeTag: "Divine Sufi Healing & Transcendent Peace",
    bpm: 65,
    color: "#059669"
  },
  {
    id: "ind-7",
    title: "Apna Time Aayega",
    artist: "Ranveer Singh & DIVINE",
    album: "Gully Boy",
    language: "Hindi",
    mood: "angry",
    duration: 130,
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/11/04/audio_33bd95d03a.mp3?filename=sport-rock-workout-126217.mp3",
    vibeTag: "Desi Hip-Hop Rebellion & Relentless Fire",
    bpm: 142,
    color: "#ef4444"
  },
  // =========================================================================
  // 8. DEVOTIONAL / PRAYER COLLECTION (Namaste & Spiritual Beats)
  // =========================================================================
  {
    id: "dev-1",
    title: "Shri Hanuman Chalisa",
    artist: "Hariharan & Gulshan Kumar",
    album: "Shree Hanuman Chalisa",
    language: "Hindi",
    mood: "devotional",
    duration: 580,
    cover: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=meditation-peace-spiritual-11884.mp3",
    vibeTag: "Divine Strength & Sacred Prayer",
    bpm: 72,
    color: "#f59e0b"
  },
  {
    id: "dev-2",
    title: "Achyutam Keshavam",
    artist: "Vikram Hazra & Art of Living",
    album: "Krishna Bhajans",
    language: "Hindi",
    mood: "devotional",
    duration: 320,
    cover: "https://images.unsplash.com/photo-1609137144822-45e0d4ecb9b8?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=meditation-flute-14282.mp3",
    vibeTag: "Soulful Krishna Bhajan & Sacred Peace",
    bpm: 65,
    color: "#f59e0b"
  },
  {
    id: "dev-3",
    title: "Shiv Tandav Stotram",
    artist: "Shankar Mahadevan",
    album: "Shiv Mahimna",
    language: "Sanskrit",
    mood: "devotional",
    duration: 375,
    cover: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2021/08/09/audio_88447e706f.mp3?filename=ambient-sacred-temple-bell-7988.mp3",
    vibeTag: "Transcendent Cosmic Energy & Devotion",
    bpm: 88,
    color: "#f59e0b"
  },
  {
    id: "dev-4",
    title: "Radhe Radhe Radhe Sham",
    artist: "Gaurav Krishna Goswami",
    album: "Radha Krishna Amrit",
    language: "Hindi",
    mood: "devotional",
    duration: 410,
    cover: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_db659e9c9c.mp3?filename=indian-flute-mantra-110825.mp3",
    vibeTag: "Vrindavan Bhakti & Divine Love",
    bpm: 78,
    color: "#f59e0b"
  },
  {
    id: "dev-5",
    title: "Mangal Bhavan Amangal Hari",
    artist: "Ravindra Jain",
    album: "Ramcharitmanas",
    language: "Hindi",
    mood: "devotional",
    duration: 360,
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=60",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939b4b0e9.mp3?filename=peaceful-ambient-chimes-124434.mp3",
    vibeTag: "Shri Ram Bhakti & Serenity",
    bpm: 70,
    color: "#f59e0b"
  }
];

// Helper to filter songs by mood
function getSongsForMood(mood) {
  const normalized = (mood || "neutral").toLowerCase();

  if (normalized === "devotional" || normalized === "prayer" || normalized === "namaste") {
    const devSongs = musicCatalog.filter(s => s.mood === "devotional");
    if (devSongs.length > 0) return devSongs;
  }
  if (normalized === "happy" || normalized === "joy") {
    return musicCatalog.filter(s => s.mood === "happy");
  }
  if (normalized === "sad" || normalized === "sorrow") {
    return musicCatalog.filter(s => s.mood === "sad");
  }
  if (normalized === "angry") {
    return musicCatalog.filter(s => s.mood === "angry");
  }
  if (normalized === "surprised" || normalized === "surprise") {
    return musicCatalog.filter(s => s.mood === "surprised");
  }
  if (normalized === "fear" || normalized === "fearful") {
    return musicCatalog.filter(s => s.mood === "neutral" || s.mood === "sad");
  }
  if (normalized === "disgusted" || normalized === "disgust") {
    return musicCatalog.filter(s => s.mood === "neutral" || s.mood === "happy");
  }

  return musicCatalog.filter(s => s.mood === "neutral" || s.mood === "happy");
}

module.exports = {
  musicCatalog,
  getSongsForMood
};
