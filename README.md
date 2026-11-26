# 🎧 AURA SYNC — Face Expression Detector & AI Music Player

> **A full-stack, AI-powered intelligent music ecosystem that detects facial expressions in real-time through the webcam to dynamically curate, stream, and sync mood-aligned music.**

Built with an enterprise-grade MVC architecture inspired by the modern cohort full-stack standard (**Node.js, Express, MongoDB, Socket.io, EJS, face-api.js, and Google Gemini AI**).

---

## 🌟 Key Features

### 1. 📸 Real-Time Facial Expression Recognition
- Uses **face-api.js** (`TinyFaceDetector` + `FaceExpressionNet`) with pre-bundled local neural network weights in `/models/` (zero external CDN dependency).
- Real-time detection of 7 micro-expressions:
  - 😄 **Happy** ➔ Upbeat Euphoria & Uplifting Pop
  - 😢 **Melancholy / Sad** ➔ Emotional Piano & Ambient Solitude
  - 😌 **Neutral / Calm** ➔ Lo-Fi Study Beats & Gentle Nature Chimes
  - 😲 **Surprised** ➔ Hyper-Energetic Future Bass & Synthwave
  - 🔥 **Angry / Intense** ➔ Overdrive Heavy Rock & Driving Beats
  - 🧘 **Fear / Disgust** ➔ 432Hz Soothing Frequencies & Cleansing Soundscapes
- **Auto-Sync Mode**: Debounced expression transitions switch playlists smoothly without flickering or abrupt interruptions.
- **Privacy First**: Video processing runs 100% locally in-browser on client hardware; no video streams are sent across the network.

### 2. 🎵 Full-Featured Audio Player & Web Audio Visualizer
- **Complete Controls**: Play/Pause, Next, Previous, Shuffle, Repeat (One/All), Volume Slider with Mute, and interactive Seek Scrub bar.
- **Live Spectrum Visualizer**: Web Audio API analyser node renders animated reactive soundwave bars synced to music frequencies.
- **Audio Synthesizer Fallback**: Built-in Web Audio API melodic synth engine guarantees music is never interrupted even when offline.

### 3. 🤖 Aura AI DJ (Socket.IO + Google Gemini)
- Integrated with **`@google/genai`** to generate live, contextual radio commentary whenever an emotion is detected.
- **Real-Time AI DJ Lounge**: Slide-out chat drawer powered by **Socket.io** allows natural conversation with Aura DJ for song explanations, mood advice, and recommendations.
- Resilient fallback DJ personality engine when running without an external API key.

### 4. 📊 Emotion Analytics & History Tracking
- Automatically records detection events with timestamp, emotion type, and confidence score.
- Visual breakdown of mood distribution (% Happy, % Sad, % Neutral, etc.).
- Historical timeline of recent emotional expressions.

### 5. 🔐 Full-Stack Authentication & Dual-Engine Persistence
- **JWT Cookies & bcryptjs** password hashing.
- User accounts, favorites tracking, and custom preferences.
- **⚡ Instant Guest Demo**: One-click demo login for immediate evaluation without registration.
- **Dual Database Adapter**: Seamlessly connects to MongoDB when available, and automatically activates an in-memory/JSON fallback mode if MongoDB is offline — ensuring the application **never crashes on startup**.

---

## 🏗️ Project Architecture

```
face-expression-detector-music-player/
├── public/
│   ├── models/                 # face-api.js neural network weights
│   │   ├── tiny_face_detector_model-shard1
│   │   ├── tiny_face_detector_model-weights_manifest.json
│   │   ├── face_expression_model-shard1
│   │   └── face_expression_model-weights_manifest.json
│   ├── vendor/
│   │   └── face-api.min.js     # Bundled face-api client library
│   ├── styles/
│   │   └── app.css             # Glassmorphic dark theme & mood aura styles
│   └── scripts/
│       ├── player.js           # Audio engine & visualizer
│       ├── detector.js         # Webcam face expression tracker
│       ├── dj-chat.js          # Socket.io AI DJ client
│       └── main.js             # Application orchestrator
├── src/
│   ├── app.js                  # Express setup, middleware & route binding
│   ├── controllers/
│   │   ├── auth.controller.js  # Register, login, guest, profile handlers
│   │   └── music.controller.js # Catalog, mood tracks, analytics, favorites
│   ├── db/
│   │   └── db.js               # MongoDB connection + Graceful In-Memory fallback
│   ├── middleware/
│   │   └── auth.middleware.js  # JWT cookie authentication
│   ├── models/
│   │   ├── user.model.js       # User repository
│   │   ├── history.model.js    # Emotion scan history repository
│   │   ├── playlist.model.js   # Playlist repository
│   │   └── music.data.js       # Curated mood-aligned audio catalog
│   ├── routes/
│   │   ├── auth.routes.js      # /auth endpoints
│   │   ├── music.routes.js     # /api/music endpoints
│   │   └── index.routes.js     # Main view route
│   ├── services/
│   │   └── ai.service.js       # Google Gemini integration & DJ personality
│   └── socket/
│       └── socket.server.js    # Real-time WebSockets
├── views/
│   ├── index.ejs               # Main Music Player & Face Radar
│   ├── login.ejs               # Modern sign-in page
│   └── register.ejs            # Modern registration page
├── .env                        # Configuration variables
├── package.json
└── server.js                   # Server entry point
```

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
The `.env` file comes pre-configured with default values:
```env
PORT=3000
JWT_SECRET=super-secret-music-player-cohort-key-2026
MONGODB_URI=mongodb://127.0.0.1:27017/face_music_player
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If MongoDB or GEMINI_API_KEY is not configured, the app will run in fallback mode with full functionality!)*

### 3. Launch the Server
```bash
npm start
```
Then open your browser at **[http://localhost:3000](http://localhost:3000)**.

---

## ⌨️ Keyboard Shortcuts
- <kbd>Space</kbd> : Play / Pause toggle
- <kbd>→</kbd> : Next track
- <kbd>←</kbd> : Previous track
- <kbd>M</kbd> : Mute / Unmute audio
