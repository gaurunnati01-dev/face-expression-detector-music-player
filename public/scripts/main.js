/**
 * AURA MUSIC — MAIN APPLICATION SCRIPT
 * Spotify Web API (free previews), real-time face expression detection,
 * Web Audio spectrum visualizer, and intelligent mood sync.
 */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.__INITIAL_DATA__ || {};
  let currentMood = data.initialMood || "happy";
  const user = data.user || null;
  let activePlaylist = data.catalog || [];
  let currentSearchQuery = "";
  let currentArtistFilter = "all";
  let searchDebounceTimer = null;
  let searchPageLimit = 30;

  // ── Core Engines ────────────────────────────────────────────────────────────
  const player = new MusicPlayer();
  const visualizer = new AudioVisualizer("visualizerCanvas", player);
  const dj = new DJChatLounge();

  // Gesture detector — prayer/Namaste → devotional mood
  const gestureDetector = (typeof GestureDetector !== "undefined")
    ? new GestureDetector({
        onGestureDetected: (gesture, confidence) => {
          if (detector && typeof detector.lockMood === "function") {
            detector.lockMood("devotional", 15000);
          }
          showToast("Namaste detected — Switching to Devotional Music");
          handleEmotionDetected(gesture, confidence);
        }
      })
    : null;

  // ── DOM REFERENCES ──────────────────────────────────────────────────────────
  const btnPlayPause      = document.getElementById("btnPlayPause");
  const playPauseIcon     = document.getElementById("playPauseIcon");
  const btnNext           = document.getElementById("btnNext");
  const btnPrev           = document.getElementById("btnPrev");
  const btnShuffle        = document.getElementById("btnShuffle");
  const btnRepeat         = document.getElementById("btnRepeat");
  const progressTrack     = document.getElementById("progressTrack");
  const progressFill      = document.getElementById("progressFill");
  const currentTimeLabel  = document.getElementById("currentTimeLabel");
  const durationLabel     = document.getElementById("durationLabel");
  const volumeSlider      = document.getElementById("volumeSlider");
  const btnMute           = document.getElementById("btnMute");
  const dockArt           = document.getElementById("dockArt");
  const dockTitle         = document.getElementById("dockTitle");
  const dockArtist        = document.getElementById("dockArtist");
  const dockFavBtn        = document.getElementById("dockFavBtn");

  const heroCoverArt      = document.getElementById("heroCoverArt");
  const heroTitle         = document.getElementById("heroTitle");
  const heroArtist        = document.getElementById("heroArtist");
  const heroVibeTag       = document.getElementById("heroVibeTag");
  const heroMoodTag       = document.getElementById("heroMoodTag");
  const heroDJCommentary  = document.getElementById("djCommentaryText");

  const moodNameLabel     = document.getElementById("moodNameLabel");
  const confidenceValue   = document.getElementById("confidenceValue");
  const autoSyncToggle    = document.getElementById("autoSyncToggle");
  const btnToggleCameraView = document.getElementById("btnToggleCameraView");
  const camBtnLabel       = document.getElementById("camBtnLabel");
  const camNavBadge       = document.getElementById("camNavBadge");

  const cameraDeck        = document.getElementById("cameraDeck");
  const btnStartCam       = document.getElementById("btnStartCam");
  const btnCloseCameraDeck= document.getElementById("btnCloseCameraDeck");

  const songSearchInput   = document.getElementById("songSearchInput");
  const btnClearSearch    = document.getElementById("btnClearSearch");
  const songGrid          = document.getElementById("songGrid");
  const musicLoadingSpinner = document.getElementById("musicLoadingSpinner");
  const btnLoadMoreTracks = document.getElementById("btnLoadMoreTracks");
  const artistPills       = document.querySelectorAll(".pill-btn[data-artist]");
  const moodPills         = document.querySelectorAll(".pill-btn[data-filter]");
  const sidebarMoodBtns   = document.querySelectorAll(".sidebar-mood-btn");

  const navAnalytics      = document.getElementById("navAnalytics");
  const analyticsModal    = document.getElementById("analyticsModal");
  const btnCloseAnalytics = document.getElementById("btnCloseAnalytics");
  const navFavorites      = document.getElementById("navFavorites");
  const navDiscover       = document.getElementById("navDiscover");
  const navCamera         = document.getElementById("navCamera");
  const btnMobileMenu     = document.getElementById("btnMobileMenu");
  const sidebarEl         = document.querySelector(".sidebar");
  const sidebarBackdrop   = document.getElementById("sidebarBackdrop");

  function closeMobileSidebar() {
    sidebarEl?.classList.remove("mobile-open");
    sidebarBackdrop?.classList.remove("active");
  }

  if (btnMobileMenu && sidebarEl) {
    btnMobileMenu.addEventListener("click", () => {
      const opening = !sidebarEl.classList.contains("mobile-open");
      sidebarEl.classList.toggle("mobile-open", opening);
      sidebarBackdrop?.classList.toggle("active", opening);
    });
  }
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", closeMobileSidebar);
  }
  document.querySelectorAll(".sidebar .nav-item, .sidebar .sidebar-mood-btn").forEach((el) => {
    el.addEventListener("click", closeMobileSidebar);
  });

  // ── FACE DETECTOR ──────────────────────────────────────────────────────────
  const detector = new FaceExpressionDetector({
    onProbabilities: (expressions, dominant, confidence) => {
      updateGauges(expressions);
      if (confidenceValue) confidenceValue.textContent = `${confidence}%`;
    },
    onEmotionDetected: (emotion, confidence) => {
      handleEmotionDetected(emotion, confidence);
    }
  });
  window.__auraFaceDetector = detector;

  // ── INIT PLAYER ─────────────────────────────────────────────────────────────
  // Resolve Spotify preview URL first, then load playlist (no autoplay on init)
  async function initPlayer() {
    if (data.currentSong) {
      const song = { ...data.currentSong };
      const playlist = [song, ...activePlaylist.filter(s => s.id !== song.id)];

      if (!isValidAudioUrl(song.audioUrl)) {
        try {
          const resolved = await getPlayableUrl(song);
          if (resolved) {
            song.audioUrl = resolved;
            playlist[0] = song;
            const idx = activePlaylist.findIndex(s => s.id === song.id);
            if (idx !== -1) activePlaylist[idx].audioUrl = resolved;
          }
        } catch (e) {}
      }

      activePlaylist = playlist;
      player.loadPlaylist(playlist, 0, false);
    } else if (activePlaylist && activePlaylist.length > 0) {
      player.loadPlaylist(activePlaylist, 0, false);
    }
  }
  initPlayer();

  // ── PLAYER CALLBACKS ────────────────────────────────────────────────────────
  player.onTrackChange = (song) => {
    if (!song) return;
    const cover = song.cover || "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format";
    if (heroCoverArt) heroCoverArt.src = cover;
    if (heroTitle)    heroTitle.textContent  = song.title  || "Unknown";
    if (heroArtist)   heroArtist.textContent = song.artist || "";
    if (heroVibeTag)  heroVibeTag.textContent = song.vibeTag || "Spotify Music";
    if (heroMoodTag)  heroMoodTag.textContent = song.mood   || currentMood;

    if (dockArt)    dockArt.src             = cover;
    if (dockTitle)  dockTitle.textContent   = song.title  || "Unknown";
    if (dockArtist) dockArtist.textContent  = song.artist || "";

    if (dockFavBtn) {
      dockFavBtn.setAttribute("data-fav-id", song.id);
      dockFavBtn.classList.toggle("active", isSongLiked(song.id));
    }

    // Highlight active card
    document.querySelectorAll(".song-card").forEach(c => c.classList.remove("playing"));
    const card = document.querySelector(`.song-card[data-song-id="${song.id}"]`);
    if (card) {
      card.classList.add("playing");
      const sym = card.querySelector(".card-play-action .play-symbol");
      if (sym) sym.textContent = "▶";
    }
  };

  player.onStateChange = (isPlaying) => {
    if (playPauseIcon) {
      playPauseIcon.innerHTML = isPlaying
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
    }
  };

  player.onTimeUpdate = (current, duration) => {
    const pct = duration > 0 ? (current / duration) * 100 : 0;
    if (progressFill)    progressFill.style.width  = `${pct}%`;
    if (currentTimeLabel) currentTimeLabel.textContent = formatTime(current);
    if (durationLabel)    durationLabel.textContent    = formatTime(duration);
  };

  player.onVolumeChange = (vol, isMuted) => {
    if (volumeSlider) volumeSlider.value = isMuted ? 0 : vol;
    if (btnMute) {
      btnMute.innerHTML = isMuted || vol === 0
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
  };

  // ── PLAYBACK CONTROLS ───────────────────────────────────────────────────────
  if (btnPlayPause) btnPlayPause.addEventListener("click", () => player.togglePlay());
  if (btnNext)      btnNext.addEventListener("click",      () => player.next());
  if (btnPrev)      btnPrev.addEventListener("click",      () => player.prev());

  if (btnShuffle) {
    btnShuffle.addEventListener("click", () => {
      const on = player.toggleShuffle();
      btnShuffle.classList.toggle("active", on);
      showToast(on ? "Shuffle: On" : "Shuffle: Off");
    });
  }
  if (btnRepeat) {
    btnRepeat.addEventListener("click", () => {
      const on = player.toggleRepeat();
      btnRepeat.classList.toggle("active", on);
      showToast(on ? "Repeat: On" : "Repeat: Off");
    });
  }

  if (progressTrack) {
    progressTrack.addEventListener("click", (e) => {
      const rect = progressTrack.getBoundingClientRect();
      player.seek(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener("input", e => player.setVolume(parseFloat(e.target.value)));
  }
  if (btnMute) btnMute.addEventListener("click", () => player.toggleMute());

  // ── CAMERA CONTROLS ─────────────────────────────────────────────────────────
  let isCameraActive = false;

  function toggleCameraDeck(show) {
    if (!cameraDeck) return;
    const shouldShow = show !== undefined ? show : cameraDeck.style.display === "none";
    cameraDeck.style.display = shouldShow ? "block" : "none";
    if (camBtnLabel) camBtnLabel.textContent = shouldShow ? "Hide Camera" : "Open Camera";
  }

  if (btnToggleCameraView) btnToggleCameraView.addEventListener("click", () => toggleCameraDeck());
  if (btnCloseCameraDeck)  btnCloseCameraDeck.addEventListener("click",  () => toggleCameraDeck(false));
  if (navCamera) {
    navCamera.addEventListener("click", () => {
      toggleCameraDeck(true);
      cameraDeck?.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (btnStartCam) {
    btnStartCam.addEventListener("click", async () => {
      if (!isCameraActive) {
        btnStartCam.textContent = "Starting...";
        btnStartCam.disabled = true;
        const ok = await detector.startCamera();
        btnStartCam.disabled = false;
        if (ok) {
          isCameraActive = true;
          btnStartCam.textContent = "Stop Camera";
          btnStartCam.classList.replace("btn-primary", "btn-ghost-border");
          if (camNavBadge) { camNavBadge.textContent = "Live"; camNavBadge.style.background = "rgba(16,185,129,0.25)"; }
          showToast("Camera active — smile or relax to sync music!");

          // Start gesture detector alongside face detector
          if (gestureDetector) {
            const videoEl = document.getElementById("webcamVideo");
            const loaded = await gestureDetector.init(videoEl);
            if (loaded) {
              gestureDetector.start();
              showToast("Namaste prayer gesture detection active");
            }
          }
        } else {
          btnStartCam.textContent = "Turn On Camera";
          showToast("Could not access camera. Check browser permissions.");
        }
      } else {
        detector.stopCamera();
        if (gestureDetector) gestureDetector.stop();
        isCameraActive = false;
        btnStartCam.textContent = "Turn On Camera";
        btnStartCam.classList.replace("btn-ghost-border", "btn-primary");
        if (camNavBadge) { camNavBadge.textContent = "Ready"; camNavBadge.style.background = ""; }
        showToast("Camera paused");
      }
    });
  }

  // ── EMOTION DETECTED ────────────────────────────────────────────────────────
  // Resolve Spotify preview for the first recommended track before playing
  async function handleEmotionDetected(emotion, confidence) {
    setMoodUI(emotion);
    const isAutoSync  = autoSyncToggle ? autoSyncToggle.checked : true;
    const currentSong = player.getCurrentSong();

    try {
      const res = await fetch("/api/music/detect-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emotion, confidence,
          songTitle: currentSong?.title  || "None",
          artist:    currentSong?.artist || "None",
          songId:    currentSong?.id     || "None"
        })
      });
      const resData = await res.json();

      if (resData.success && resData.commentary && heroDJCommentary) {
        heroDJCommentary.textContent = `"${resData.commentary}"`;
      }

      if (isAutoSync && resData.recommendedSongs?.length > 0) {
        const songs = resData.recommendedSongs;
        renderSongCards(songs);
        activePlaylist = songs;

        // Load without autoplay, resolve first track URL, then play
        player.loadPlaylist(songs, 0, false);
        const first = { ...songs[0] };
        if (!isValidAudioUrl(first.audioUrl)) {
          const url = await getPlayableUrl(first);
          if (url) { first.audioUrl = url; activePlaylist[0] = first; player.playlist[0] = first; }
        }
        player.loadTrack(first, true);
        showToast(`Playing ${emotion} station`);
      }
    } catch (e) {
      console.warn("Detection log error:", e);
    }

    dj.emitEmotionUpdate(emotion, confidence);
  }

  function updateGauges(expressions) {
    ["happy", "sad", "neutral", "surprised", "angry"].forEach((key) => {
      const val = Math.round((expressions[key] || 0) * 100);
      const valEl = document.getElementById(`val-${key}`);
      const barEl = document.getElementById(`bar-${key}`);
      if (valEl) valEl.textContent = `${val}%`;
      if (barEl) barEl.style.width = `${val}%`;
    });
  }

  function setMoodUI(mood) {
    currentMood = mood;
    document.body.setAttribute("data-mood", mood);
    if (moodNameLabel) moodNameLabel.textContent = mood.toUpperCase();
    sidebarMoodBtns.forEach(btn =>
      btn.classList.toggle("active", btn.getAttribute("data-mood") === mood)
    );
  }

  // ── SIDEBAR MOOD PILLS ──────────────────────────────────────────────────────
  sidebarMoodBtns.forEach(btn => {
    btn.addEventListener("click", async () => {
      const mood = btn.getAttribute("data-mood");
      if (detector && typeof detector.lockMood === "function") {
        detector.lockMood(mood, 15000);
      }
      setMoodUI(mood);
      showLoading(true);
      try {
        const res    = await fetch(`/api/music/mood/${mood}`);
        const result = await res.json();
        if (result.success && result.songs.length > 0) {
          activePlaylist = result.songs;
          renderSongCards(result.songs);
          player.loadPlaylist(result.songs, 0, false);
          // Resolve first track then play
          const first = { ...result.songs[0] };
          const url   = await getPlayableUrl(first);
          if (url) { first.audioUrl = url; activePlaylist[0] = first; player.playlist[0] = first; }
          player.loadTrack(first, true);
          showToast(`Now playing ${mood} station`);
        }
      } catch (err) {
        showToast("Could not load station right now.");
      } finally {
        showLoading(false);
      }
    });
  });

  // ── FETCH TRACKS (generic) ──────────────────────────────────────────────────
  async function fetchTracks(endpoint) {
    showLoading(true);
    try {
      const res  = await fetch(endpoint);
      const data = await res.json();
      if (data.success && data.songs) {
        activePlaylist = data.songs;
        renderSongCards(data.songs);
        // Load into player without autoplay — user clicks cards to play
        player.loadPlaylist(data.songs, 0, false);
      }
    } catch (e) {
      console.error("Music fetch error:", e);
      showToast("Unable to load songs right now.");
    } finally {
      showLoading(false);
    }
  }

  function showLoading(show) {
    if (musicLoadingSpinner) musicLoadingSpinner.style.display = show ? "flex" : "none";
  }

  // ── SEARCH ──────────────────────────────────────────────────────────────────
  if (songSearchInput) {
    songSearchInput.addEventListener("input", e => {
      const val = e.target.value.trim();
      currentSearchQuery = val;
      if (btnClearSearch) btnClearSearch.style.display = val ? "block" : "none";
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        if (val.length >= 2) {
          searchPageLimit = 30;
          fetchTracks(`/api/music/search?q=${encodeURIComponent(val)}&limit=${searchPageLimit}`);
        } else if (val.length === 0) {
          fetchTracks(`/api/music/explore?category=trending&limit=30`);
        }
      }, 400);
    });
  }

  if (btnClearSearch) {
    btnClearSearch.addEventListener("click", () => {
      songSearchInput.value = "";
      currentSearchQuery = "";
      btnClearSearch.style.display = "none";
      fetchTracks(`/api/music/explore?category=trending&limit=30`);
    });
  }

  // ── EXPLORE PILLS ───────────────────────────────────────────────────────────
  artistPills.forEach(pill => {
    pill.addEventListener("click", () => {
      artistPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const explore = pill.getAttribute("data-explore");
      const artist  = pill.getAttribute("data-artist");
      currentArtistFilter = artist || explore || "all";
      searchPageLimit = 30;

      if (explore === "trending" || artist === "all") {
        fetchTracks(`/api/music/explore?category=trending&limit=30`);
        showToast("Loading trending music");
      } else if (explore) {
        fetchTracks(`/api/music/explore?category=${encodeURIComponent(explore)}&limit=30`);
        showToast(`Exploring ${pill.textContent.trim()}`);
      } else if (artist) {
        fetchTracks(`/api/music/search?q=${encodeURIComponent(artist)}&limit=30`);
        showToast(`Songs by ${artist}`);
      }
    });
  });

  // ── MOOD FILTER PILLS ───────────────────────────────────────────────────────
  moodPills.forEach(pill => {
    pill.addEventListener("click", () => {
      moodPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const mood = pill.getAttribute("data-filter");
      if (mood === "all") {
        fetchTracks(`/api/music/explore?category=trending&limit=30`);
      } else {
        fetchTracks(`/api/music/mood/${mood}`);
        setMoodUI(mood);
      }
    });
  });

  // ── LOAD MORE ───────────────────────────────────────────────────────────────
  if (btnLoadMoreTracks) {
    btnLoadMoreTracks.addEventListener("click", () => {
      searchPageLimit += 25;
      const q = currentSearchQuery || (currentArtistFilter !== "all" ? currentArtistFilter : "Bollywood Hindi");
      fetchTracks(`/api/music/search?q=${encodeURIComponent(q)}&limit=${searchPageLimit}`);
    });
  }

  // ── RENDER CARDS ────────────────────────────────────────────────────────────
  function renderSongCards(songs) {
    if (!songGrid) return;
    if (!songs || songs.length === 0) {
      songGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-dim);">
          <p style="font-size:1.1rem;margin-bottom:6px;">No songs found.</p>
          <p style="font-size:0.85rem;">Try searching for another artist or genre.</p>
        </div>`;
      return;
    }

    songGrid.innerHTML = songs.map(song => {
      const isLiked   = isSongLiked(song.id);
      const hasPrev   = song.hasPreview !== false && song.audioUrl;
      const badge     = hasPrev ? '<span class="card-preview-badge">30s Preview</span>' : '<span class="card-preview-badge" style="background:rgba(255,100,100,0.25)">No Preview</span>';
      return `
        <div class="song-card glass-panel" data-song-id="${song.id}"
             data-mood="${song.mood||'all'}" data-artist="${escapeHtml(song.artist)}"
             data-title="${escapeHtml(song.title)}" data-audio="${escapeHtml(song.audioUrl||'')}">
          <div class="card-art-box">
            <img src="${song.cover||''}" alt="${escapeHtml(song.title)}"
                 class="card-art-img" loading="lazy"
                 onerror="this.src='https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format'">
            <button class="card-play-action" data-play-id="${song.id}" title="Play Track">
              <span class="play-symbol">▶</span>
            </button>
            ${badge}
          </div>
          <div class="card-info-box">
            <h4 class="card-song-title">${escapeHtml(song.title)}</h4>
            <p class="card-song-artist">${escapeHtml(song.artist)}</p>
            <div class="card-footer-meta">
              <span class="card-tag">${escapeHtml(song.genre||song.mood||'Music')}</span>
              <button class="btn-like ${isLiked?'active':''}" data-fav-id="${song.id}" title="Like song">♥</button>
            </div>
          </div>
        </div>`;
    }).join("");

    attachCardEventListeners();
  }

  // ── CARD EVENT LISTENERS ────────────────────────────────────────────────────
  function attachCardEventListeners() {
    document.querySelectorAll(".song-card").forEach(card => {
      card.onclick = async (e) => {
        if (e.target.closest(".btn-like")) return; // Don't play if heart clicked

        const songId = card.getAttribute("data-song-id");

        // Find song in active playlist or reconstruct from DOM attributes
        let song = activePlaylist.find(s => String(s.id) === String(songId));
        if (!song) {
          song = {
            id:       songId,
            title:    card.getAttribute("data-title")  || card.querySelector(".card-song-title")?.textContent?.trim()  || "Unknown",
            artist:   card.getAttribute("data-artist") || card.querySelector(".card-song-artist")?.textContent?.trim() || "",
            cover:    card.querySelector(".card-art-img")?.src || "",
            audioUrl: card.getAttribute("data-audio") || null,
            mood:     card.getAttribute("data-mood")  || "all"
          };
        }
        if (!song) return;

        // Visual feedback immediately
        document.querySelectorAll(".song-card").forEach(c => c.classList.remove("playing"));
        card.classList.add("playing");
        const playBtn = card.querySelector(".card-play-action .play-symbol");
        if (playBtn) playBtn.textContent = "⟳";

        // Resolve audio stream if missing or placeholder
        if (!isValidAudioUrl(song.audioUrl)) {
          const url = await getPlayableUrl(song);
          if (url) {
            song.audioUrl = url;
            card.setAttribute("data-audio", url);
          }
        }

        if (playBtn) playBtn.textContent = "▶";

        if (!isValidAudioUrl(song.audioUrl)) {
          showToast(`Could not load audio for ${song.title}`);
          return;
        }

        // Sync updated song back into both playlists
        const listIdx = activePlaylist.findIndex(s => String(s.id) === String(song.id));
        if (listIdx !== -1) activePlaylist[listIdx] = song;
        else                activePlaylist.unshift(song);
        const playerIdx = player.playlist.findIndex(s => String(s.id) === String(song.id));
        if (playerIdx !== -1) player.playlist[playerIdx] = song;
        else                player.playlist.unshift(song);

        player.loadTrack(song, true);
        showToast(`Now playing: ${song.title}`);
      };
    });

    // Like button
    document.querySelectorAll(".btn-like").forEach(likeBtn => {
      likeBtn.onclick = async (e) => {
        e.stopPropagation();
        const songId = likeBtn.getAttribute("data-fav-id");
        if (!songId) return;
        likeBtn.classList.toggle("active");
        const active = likeBtn.classList.contains("active");
        toggleLocalFavorite(songId, active);
        try {
          await fetch("/api/music/favorite", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ songId })
          });
          showToast(active ? "Added to Liked Songs" : "Removed from Liked Songs");
        } catch { showToast(active ? "Saved locally" : "Removed locally"); }
      };
    });
  }

  // ── FAVORITES ───────────────────────────────────────────────────────────────
  const localFavorites = new Set((user?.favorites || []).map(String));
  function isSongLiked(id)         { return localFavorites.has(String(id)); }
  function toggleLocalFavorite(id, add) { add ? localFavorites.add(String(id)) : localFavorites.delete(String(id)); }

  // ── NAV: FAVORITES ──────────────────────────────────────────────────────────
  if (navFavorites) {
    navFavorites.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
      navFavorites.classList.add("active");
      const liked = activePlaylist.filter(s => localFavorites.has(String(s.id)));
      renderSongCards(liked);
      showToast(`${localFavorites.size} Liked Songs`);
    });
  }

  // ── NAV: DISCOVER ───────────────────────────────────────────────────────────
  if (navDiscover) {
    navDiscover.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
      navDiscover.classList.add("active");
      fetchTracks(`/api/music/explore?category=trending&limit=30`);
      showToast("Loading trending music");
    });
  }

  // ── ANALYTICS MODAL ─────────────────────────────────────────────────────────
  if (navAnalytics) {
    navAnalytics.addEventListener("click", async () => {
      if (analyticsModal) analyticsModal.classList.add("open");
      await loadAnalytics();
    });
  }
  if (btnCloseAnalytics) {
    btnCloseAnalytics.addEventListener("click", () => analyticsModal?.classList.remove("open"));
  }

  async function loadAnalytics() {
    try {
      const res  = await fetch("/api/music/analytics");
      const { success, stats, recent } = await res.json();
      if (!success) return;

      const totalEl = document.getElementById("statTotalScans");
      if (totalEl) totalEl.textContent = stats.total || 0;

      let topMood = "Happy", highest = 0;
      Object.keys(stats.counts || {}).forEach(k => {
        if (stats.counts[k] > highest) { highest = stats.counts[k]; topMood = k; }
      });
      const domEl = document.getElementById("statDominantMood");
      if (domEl) domEl.textContent = topMood.toUpperCase();

      const bars = document.getElementById("analyticsDistributionBars");
      if (bars) {
        bars.innerHTML = Object.keys(stats.percentages || {}).map(m => `
          <div style="margin-bottom:7px;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:2px;">
              <span style="text-transform:capitalize;">${m}</span><span>${stats.percentages[m]}%</span>
            </div>
            <div style="height:5px;background:rgba(255,255,255,0.08);border-radius:3px;">
              <div style="height:100%;width:${stats.percentages[m]}%;background:var(--mood-accent);border-radius:3px;"></div>
            </div>
          </div>`).join("");
      }

      const list = document.getElementById("recentScansList");
      if (list && recent?.length > 0) {
        list.innerHTML = recent.map(r => `
          <div class="scan-item">
            <span><strong>${r.emotion.toUpperCase()}</strong> (${Math.round((r.confidence||0.8)*100)}%)</span>
            <span style="color:var(--text-dim);font-size:0.75rem;">
              ${new Date(r.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
            </span>
          </div>`).join("");
      }
    } catch (e) { console.warn("Analytics load error:", e); }
  }

  // ── KEYBOARD SHORTCUTS ──────────────────────────────────────────────────────
  window.addEventListener("keydown", e => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space")      { e.preventDefault(); player.togglePlay(); }
    else if (e.code === "ArrowRight") player.next();
    else if (e.code === "ArrowLeft")  player.prev();
    else if (e.code === "KeyM")       player.toggleMute();
  });

  // ── DJ QUICK PROMPTS ────────────────────────────────────────────────────────
  document.querySelectorAll(".prompt-btn").forEach(chip => {
    chip.addEventListener("click", () => {
      const prompt = chip.getAttribute("data-prompt") || chip.textContent.trim();
      const queryMap = {
        "Arijit": "Arijit Singh soulful romantic Hindi",
        "energy": "Neha Kakkar Honey Singh party dance",
        "study":  "Hindi lofi chill acoustic study beats"
      };
      let query = "Bollywood Hindi hits";
      for (const [key, val] of Object.entries(queryMap)) {
        if (prompt.toLowerCase().includes(key.toLowerCase())) { query = val; break; }
      }
      fetchTracks(`/api/music/search?q=${encodeURIComponent(query)}&limit=20`);
      showToast(`Finding: ${query}`);
    });
  });

  // ── INITIAL GRID LOAD ───────────────────────────────────────────────────────
  setTimeout(() => {
    const hasServerCards = document.querySelector("#songGrid .song-card");
    if (!hasServerCards) {
      fetchTracks(`/api/music/explore?category=trending&limit=30`);
    } else {
      // Attach events to server-rendered cards
      attachCardEventListeners();
    }
  }, 100);

  // ── HELPERS ─────────────────────────────────────────────────────────────────

  /**
   * Returns true for valid, playable audio URLs (Spotify CDN previews, etc.)
   * Returns false for null, Pixabay placeholder URLs, or empty strings.
   */
  function isValidAudioUrl(url) {
    if (!url || typeof url !== "string" || url === "null" || url.trim() === "") return false;
    if (url.includes("pixabay.com")) return false; // ignore fake demo placeholders
    return url.startsWith("http://") || url.startsWith("https://");
  }

  /**
   * Resolves a real Spotify 30s preview URL for any song.
   * Songs from Spotify search already have audioUrl set.
   * Songs from the local catalog (Pixabay/fake) are looked up by title + artist.
   */
  async function getPlayableUrl(song) {
    if (isValidAudioUrl(song.audioUrl)) return song.audioUrl;
    try {
      const params = new URLSearchParams({ title: song.title || '', artist: song.artist || '' });
      const res  = await fetch(`/api/music/preview?${params}`);
      const data = await res.json();
      if (data.success && data.track?.audioUrl) {
        if (data.track.cover) {
          song.cover = data.track.cover;
          const cardImg = document.querySelector(`.song-card[data-song-id="${song.id}"] .card-art-img`);
          if (cardImg) cardImg.src = data.track.cover;
        }
        return data.track.audioUrl;
      }
    } catch (e) {
      console.warn("Preview resolve failed:", e.message);
    }
    return song.audioUrl || null;
  }

  function formatTime(sec) {
    if (!sec || !isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg> <span>${escapeHtml(msg)}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transition = "opacity 0.25s";
      setTimeout(() => t.remove(), 250);
    }, 2800);
  }
});
