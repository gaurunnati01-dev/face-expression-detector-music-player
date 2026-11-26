# Aura Music Player — Complete Architecture, Dependencies & Execution Blueprint (`lock.md`)

This document is the definitive technical blueprint of the **Aura Music Player** codebase. It outlines every architectural layer, external dependency, API endpoint, client-side engine, machine learning model, and execution step — detailing **what is used, from where it is loaded, why it is used, and how it executes**.

---

## 1. High-Level System Architecture

Aura is a full-stack, real-time multimodal music experience that blends:
1. **Computer Vision in the Browser**: Local client-side face expression detection (via `face-api.js`) and hand gesture recognition (via `MediaPipe Hands`).
2. **Dynamic Audio Streaming Engine**: High-fidelity, direct CDN AAC audio streams with real-time spectrum visualization via Web Audio API.
3. **Conversational AI Companion**: AI Radio DJ powered by Google Gemini (`@google/genai`).
4. **Resilient Backend & Data Architecture**: Node.js/Express server with dual-mode storage (MongoDB with automatic in-memory fallback) and WebSockets via Socket.IO.

```mermaid
flowchart TD
    subgraph Browser ["Client Browser"]
        Camera["Webcam Feed (navigator.mediaDevices)"]
        FaceDetector["FaceExpressionDetector (face-api.js)"]
        GestureDetector["GestureDetector (MediaPipe Hands)"]
        AudioEngine["MusicPlayer (HTML5 Audio + Web Audio API)"]
        Visualizer["AudioVisualizer (Canvas 2D)"]
        DJChat["DJChatLounge (Socket.IO Client)"]
    end

    subgraph Server ["Node.js / Express Server"]
        HTTP["Express 5 Router"]
        MusicSvc["Music Service (Decrypted High-Res CDN Streams)"]
        AISvc["AI Service (Google Gemini 2.0 Flash)"]
        SocketSvr["Socket.IO Server"]
        DB["Mongoose / In-Memory Store"]
    end

    Camera --> FaceDetector
    Camera --> GestureDetector
    FaceDetector -- "Dominant Emotion" --> HTTP
    GestureDetector -- "Namaste / Prayer Pose" --> HTTP
    HTTP --> MusicSvc
    HTTP --> AISvc
    MusicSvc -- "Direct Audio Streams" --> AudioEngine
    AudioEngine --> Visualizer
    DJChat <--> SocketSvr
    SocketSvr <--> AISvc
    HTTP --> DB
```

---

## 2. Technology Stack & External Dependencies

### 2.1 Backend Dependencies (`package.json`)
| Package | Version | Source / Location | Purpose |
|---|---|---|---|
| `express` | `^5.1.0` | npm | Core web server framework routing HTTP requests and rendering views. |
| `socket.io` | `^4.8.1` | npm | Full-duplex WebSocket server enabling real-time bi-directional DJ chat. |
| `@google/genai` | `^1.13.0` | npm | Official Google Gemini SDK for conversational AI DJ commentary. |
| `crypto-js` | `^4.2.0` | npm | Native pure-JS cryptographic library for DES-ECB stream URL decryption. |
| `mongoose` | `^8.17.0` | npm | MongoDB Object Data Modeling (ODM) library for persistent user records. |
| `bcryptjs` | `^3.0.2` | npm | Secure password hashing for user accounts. |
| `jsonwebtoken` | `^9.0.2` | npm | Signed JSON Web Tokens (JWT) stored in HTTP cookies for authentication. |
| `cookie-parser` | `^1.4.7` | npm | Parses request cookie headers to extract authentication tokens. |
| `dotenv` | `^17.2.1` | npm | Loads environment variables from `.env` into `process.env`. |
| `ejs` | `^3.1.10` | npm | Server-side template engine generating HTML dynamically. |

### 2.2 Client-Side Libraries & CDNs
| Library / Asset | Origin / CDN | Files Referenced | Purpose |
|---|---|---|---|
| `face-api.min.js` | Local `/vendor/face-api.min.js` | `views/index.ejs` | TensorFlow.js-based client-side facial expression recognition. |
| `face_expression_model` | Local `/models/` | `public/scripts/detector.js` | Pre-trained weights for 7 emotions (happy, sad, neutral, etc.). |
| `tiny_face_detector_model`| Local `/models/` | `public/scripts/detector.js` | Lightweight 224x224 CNN for bounding box face detection. |
| `@mediapipe/hands` | `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js` | `views/index.ejs`, `public/scripts/gesture.detector.js` | Real-time 21-landmark 3D hand tracking for prayer/Namaste gestures. |
| `socket.io.js` (client) | Served by Express via `/socket.io/socket.io.js` | `views/index.ejs`, `public/scripts/dj-chat.js` | Real-time client WebSocket client for AI DJ chat. |
| `SF Pro Display` Font | `https://fonts.cdnfonts.com/css/sf-pro-display` | `views/index.ejs` | Clean Apple-style typography for the user interface. |

---

## 3. Core Engine Implementations

### 3.1 Audio Streaming Engine (`src/services/music.service.js`)
* **Source of Audio**: High-bandwidth direct Content Delivery Network (CDN) streaming 160kbps AAC audio (`aac.saavncdn.com`).
* **Encryption Decryption**: Media URLs are decrypted server-side using **DES cipher in ECB mode with PKCS7 padding** using the secret key:
  ```javascript
  const DES_KEY = CryptoJS.enc.Utf8.parse('38346591');
  ```
* **Bitrate Upgrade**: Links decrypted as `_96.mp4` are automatically transformed to `_160.mp4` or `_320.mp4` for CD-quality sound.
* **CORS Support**: The streaming CDN natively returns `Access-Control-Allow-Origin: *`, allowing uninterrupted integration with HTML5 `<audio>` and the Web Audio API `AudioContext.createMediaElementSource()`.
* **Caching Layer**: In-memory LRU map (`CACHE_TTL = 15 minutes`) prevents repeated external network roundtrips for frequent searches and queries.

### 3.2 HTML5 Audio Player & Visualizer (`public/scripts/player.js`)
* **Audio Object**: Wraps native `new Audio()` with `crossOrigin = "anonymous"`.
* **Web Audio API Graph**:
  ```text
  [HTMLAudioElement] 
       ↓
  [MediaElementAudioSourceNode] 
       ↓
  [AnalyserNode (fftSize: 64)] 
       ↓
  [AudioDestinationNode (Speakers)]
  ```
* **Visualizer**: Renders 28 dynamic frequency spectrum bars on an HTML5 `<canvas>` element at 60 FPS using `requestAnimationFrame`, shaded with the active mood's dynamic accent color.
* **State Management**: Handles play, pause, next, previous, scrubbing, shuffle, repeat, and volume persistence.

### 3.3 Face Expression Detector (`public/scripts/detector.js`)
* **Architecture**: Runs `faceapi.nets.tinyFaceDetector` and `faceapi.nets.faceExpressionNet` locally in the browser on the client's GPU via WebGL/WASM.
* **Privacy**: 100% local — zero video frames are uploaded or transmitted to the network.
* **Optimized Parameters**:
  - `inputSize`: 224
  - `scoreThreshold`: 0.30 (tuned for home lighting)
* **Debounce Machine**: Prevents jarring rapid playlist shifts by accumulating consecutive readings:
  ```javascript
  if (this.consecutiveCount >= this.debounceThreshold && maxScore > 0.55 && dominant !== this.lastTriggeredEmotion) {
    this.onEmotionDetected(dominant, maxScore);
  }
  ```

### 3.4 Devotional / Namaste Gesture Detector (`public/scripts/gesture.detector.js`)
* **Technology**: Built on Google MediaPipe Hands (Lite WASM model).
* **Dual-Pose Detection Algorithm**:
  1. **Two-Handed Namaste**: Validates that both hands are vertically aligned (`wrist.y > tip.y`), wrist distance is `< 0.28`, fingertip distance is `< 0.22`, and hands are in the chest/chin region.
  2. **Single-Hand Merged Contour**: When hands are pressed firmly together, vision models often segment the joined palms as one unified vertical hand. The detector recognizes this when middle, index, and ring fingers are pointing upwards in the central chest column.
* **Responsive Polling**: Ticks every 180ms (~5.5 FPS). An accumulator score hits 0.70 confidence in ~500ms, triggering devotional mode swiftly with zero lag.
* **Mirrored Feedback**: `#gestureCanvas` is mirrored with `transform: scaleX(-1)` to match the selfie webcam, illuminating the tracked skeleton in gold when Namaste is held.

---

## 4. End-to-End Execution Flow (Step-by-Step)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser Client
    participant Server as Express Server
    participant CDN as Media Streaming CDN
    participant AI as Gemini AI API

    User->>Browser: Opens http://localhost:3000
    Browser->>Server: GET /
    Server->>CDN: Search trending Hindi/Bollywood tracks
    CDN-->>Server: Raw track list with encrypted URLs
    Server->>Server: Decrypt URLs with DES key '38346591'
    Server-->>Browser: Render index.ejs with hydrated catalog
    
    User->>Browser: Clicks "Turn On Camera"
    Browser->>Browser: Request webcam stream
    Browser->>Browser: Run TinyFaceDetector & MediaPipe Hands
    
    alt User smiles (Happy)
        Browser->>Server: POST /api/music/detect-log { emotion: "happy" }
        Server->>AI: Generate DJ commentary for Happy
        Server->>CDN: Fetch upbeat Bollywood party tracks
        CDN-->>Server: Return party audio streams
        Server-->>Browser: { commentary, recommendedSongs }
        Browser->>Browser: Autoplay recommended songs & update aura
    else User joins hands in Namaste (Prayer)
        Browser->>Browser: GestureDetector reaches 70% confidence
        Browser->>Server: POST /api/music/detect-log { emotion: "devotional" }
        Server->>CDN: Fetch Hanuman Chalisa / Shiv Tandav / Bhajans
        CDN-->>Server: Return sacred audio streams
        Server-->>Browser: { recommendedSongs }
        Browser->>Browser: Switch to Devotional mood & play devotional tracks
    end

    User->>Browser: Clicks any track in the grid
    Browser->>Browser: Load direct CDN URL into audio engine
    Browser->>CDN: Stream AAC audio chunks
    Browser->>Browser: Visualizer canvas animates in real time
```

---

## 5. File Structure & Responsibilities

```text
face-expression-detector-music-player/
│
├── server.js                      # Application entry point: initializes HTTP server, DB, Socket.IO
├── package.json                   # Project metadata, dependencies, and start scripts
├── .env                           # Environment configuration (PORT, JWT_SECRET, GEMINI_API_KEY)
├── .env.example                   # Template for environment variables
├── lock.md                        # Complete technical architecture & step description (this file)
├── test-endpoints.js              # Automated test suite for HTTP API routes and music streams
│
├── src/
│   ├── app.js                     # Express app setup: middlewares, EJS engine, static folders, route mounting
│   ├── controllers/
│   │   ├── auth.controller.js     # User registration, login, logout, and guest authentication
│   │   └── music.controller.js    # Search, explore, mood stations, preview lookup, analytics
│   ├── db/
│   │   └── db.js                  # MongoDB connection with zero-config in-memory fallback
│   ├── middleware/
│   │   └── auth.middleware.js     # JWT token verification and user extraction
│   ├── models/
│   │   ├── history.model.js       # Logged emotion detection events & distribution stats
│   │   ├── music.data.js          # Fallback music catalog definitions
│   │   ├── playlist.model.js      # User-created custom playlists
│   │   └── user.model.js          # User credentials and liked tracks
│   ├── routes/
│   │   ├── auth.routes.js         # /auth routes (login, register, guest, logout)
│   │   ├── index.routes.js        # Root / route rendering index.ejs with server-hydrated tracks
│   │   └── music.routes.js        # /api/music routes (search, mood, explore, favorite)
│   ├── services/
│   │   ├── ai.service.js          # Google Gemini 2.0 Flash conversational radio DJ logic
│   │   └── music.service.js       # JioSaavn search, DES media decryption, explore & mood queries
│   └── socket/
│       └── socket.server.js       # WebSocket event handlers for real-time AI DJ chat
│
├── public/
│   ├── models/                    # Binary weights and manifests for face-api.js
│   │   ├── face_expression_model-shard1
│   │   ├── face_expression_model-weights_manifest.json
│   │   ├── tiny_face_detector_model-shard1
│   │   └── tiny_face_detector_model-weights_manifest.json
│   ├── scripts/
│   │   ├── detector.js            # Client-side face expression detection engine
│   │   ├── dj-chat.js             # Socket.IO client handling side-drawer chat lounge
│   │   ├── gesture.detector.js    # MediaPipe Hands Namaste/prayer gesture detector
│   │   ├── main.js                # Master UI controller, event delegation, search & keyboard controls
│   │   └── player.js              # HTML5 audio playback and Web Audio API visualizer
│   ├── styles/
│   │   └── app.css                # Glassmorphic UI styles, CSS variables, animations, responsive layouts
│   └── vendor/
│       └── face-api.min.js        # Compiled face-api.js library for browser usage
│
└── views/
    ├── index.ejs                  # Primary application dashboard, camera deck, hero player, search grid
    ├── login.ejs                  # User authentication login view
    └── register.ejs               # User account registration view
```

---

## 6. API Route Specification

| Method | Endpoint | Description | Query / Body Parameters |
|---|---|---|---|
| `GET` | `/` | Renders main player view with pre-hydrated trending tracks. | None |
| `GET` | `/api/music/search` | Searches catalog and returns tracks with decrypted stream URLs. | `?q=Arijit+Singh&limit=30` |
| `GET` | `/api/music/explore` | Returns curated category tracks (trending, bollywood, lofi, etc.). | `?category=lofi&limit=30` |
| `GET` | `/api/music/mood/:mood` | Returns tracks matched to an emotion or gesture (`happy`, `devotional`, etc.). | `:mood` parameter |
| `GET` | `/api/music/preview` | Resolves the exact direct audio URL for any track title and artist. | `?title=Kesariya&artist=Arijit` |
| `POST` | `/api/music/detect-log` | Logs detected emotion/gesture, triggers Gemini DJ commentary, and returns matching songs. | `{ emotion, confidence, songTitle, artist }` |
| `GET` | `/api/music/analytics` | Returns listening history stats and emotion breakdown percentages. | None |
| `POST` | `/api/music/favorite` | Toggles like status of a song for the current user. | `{ songId }` |
| `POST` | `/auth/login` | Authenticates username/password and sets signed JWT cookie. | `{ username, password }` |
| `POST` | `/auth/register` | Registers new account with bcrypt-hashed credentials. | `{ username, email, password }` |
| `GET` | `/auth/guest` | Creates a guest session with full access without registration. | None |
| `GET` | `/auth/logout` | Clears authentication cookie and redirects to `/`. | None |

---

## 7. Configuration & Environment Variables (`.env`)

```ini
# Application Port
PORT=3000

# JWT Authentication Secret
JWT_SECRET=super-secret-music-player-cohort-key-2026

# Database Connection (MongoDB URI, falls back automatically to In-Memory store if offline)
MONGODB_URI=mongodb://127.0.0.1:27017/face_music_player

# Optional: Google Gemini API Key for dynamic real-time AI DJ commentary
# (If omitted, system uses built-in smart personality responses seamlessly)
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 8. Verification & Test Suite

The repository includes a standalone automated test suite (`test-endpoints.js`) verifying all streaming endpoints, decryption logic, and HTTP routes.

Run the test suite anytime:
```bash
node test-endpoints.js
```

Expected output:
```text
GET /                OK 75131 bytes
GET /api/music/preview OK
  -> Track: Kesariya by Pritam, Arijit Singh, Amitabh Bhattacharya
  -> Audio: https://aac.saavncdn.com/871/c2febd353f3a076a406fa37510f31f9f_160.mp4...
  -> Kun Faya Kun audio: YES (https://aac.saavncdn.com/274/aee250c500588f117ae53...)
GET /api/music/search  OK 3 results
  -> First: Dheeme Dheeme | Has audio URL
GET /api/music/explore OK 5 results
GET /api/music/mood/sad OK 30 results

All checks done!
```

---

## 9. How to Launch the Application

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Start the Server**:
   ```bash
   npm start
   ```
3. **Open the Player**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your web browser.
4. **Experience the Features**:
   - **Click any track**: Full CD-quality audio streams immediately.
   - **Turn on camera**: Smile to play happy party songs, relax to play chill lofi, or join your hands in **Namaste** to play sacred devotional music.
   - **Chat with Companion**: Click the chat bubble in the top right to chat with the AI Music DJ.
