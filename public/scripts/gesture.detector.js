/**
 * AURA SYNC — DEVOTIONAL GESTURE DETECTOR
 * Uses MediaPipe Hands to detect Namaste / prayer gesture (hands joined together).
 *
 * Handles both scenarios:
 * 1. MediaPipe detects 2 hands close together with fingers pointing up.
 * 2. MediaPipe merges pressed hands into 1 unified contour centered vertically in front of chest.
 *
 * Real-time skeleton visualization + smooth confidence accumulator.
 */

(function (global) {
  class GestureDetector {
    constructor(options = {}) {
      this.video = null;
      this.canvas = document.getElementById("gestureCanvas");
      this.statusEl = document.getElementById("gestureStatus");

      this.isLoaded = false;
      this.isActive = false;
      this.hands = null;
      this.detectIntervalId = null;
      this._sending = false;

      // Accumulator confidence [0..1]
      this.confidence = 0;
      this.triggerThreshold = 0.70;
      this.lastEmitted = null;
      this.cooldownUntil = 0;

      this.onGestureDetected = options.onGestureDetected || null;
    }

    async init(videoElement) {
      this.video = videoElement;

      // If already initialized, just update video reference and continue
      if (this.isLoaded && this.hands) return true;

      if (typeof Hands === "undefined") {
        console.warn("MediaPipe Hands library not found on page.");
        return false;
      }

      try {
        this.hands = new Hands({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`
        });

        this.hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 0, // Lite model: fastest FPS and lowest latency
          minDetectionConfidence: 0.35, // Sensitive enough for domestic lighting
          minTrackingConfidence: 0.30
        });

        this.hands.onResults((results) => this._onResults(results));

        // Initialize WASM
        if (typeof this.hands.initialize === "function") {
          await this.hands.initialize();
        }

        this.isLoaded = true;
        console.log("✅ MediaPipe Hands Gesture Detector ready");
        return true;
      } catch (err) {
        console.warn("MediaPipe Hands init warning:", err.message);
        // Still mark as loaded if hands instance was created
        if (this.hands) {
          this.isLoaded = true;
          return true;
        }
        return false;
      }
    }

    start() {
      if (!this.video) return;
      this.isActive = true;
      this.confidence = 0;
      this.lastEmitted = null;
      this.cooldownUntil = 0;

      if (this.detectIntervalId) clearInterval(this.detectIntervalId);
      // Run every 180ms (~5.5 FPS) for responsive real-time tracking
      this.detectIntervalId = setInterval(() => this._tick(), 180);
    }

    stop() {
      this.isActive = false;
      if (this.detectIntervalId) {
        clearInterval(this.detectIntervalId);
        this.detectIntervalId = null;
      }
      this.clearCanvas();
      this._setStatus("");
    }

    clearCanvas() {
      if (!this.canvas) return;
      const ctx = this.canvas.getContext("2d");
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    async _tick() {
      if (!this.isActive || this._sending || !this.hands) return;
      if (!this.video || this.video.paused || this.video.ended || !this.video.videoWidth) return;

      this._sending = true;
      try {
        await this.hands.send({ image: this.video });
      } catch (e) {
        // Frame skipped — proceed to next tick
      } finally {
        this._sending = false;
      }
    }

    _onResults(results) {
      if (!this.isActive) return;

      const landmarks = results.multiHandLandmarks || [];

      // If no hands detected at all, immediately clear canvas & status
      if (landmarks.length === 0) {
        this.confidence = 0;
        this._setStatus("");
        this.clearCanvas();
        const bar = document.getElementById("bar-devotional");
        const val = document.getElementById("val-devotional");
        if (bar) bar.style.width = "0%";
        if (val) val.textContent = "—";
        return;
      }

      // Check if hands match prayer pose
      const isPrayer = this._evaluatePrayerPose(landmarks);

      const now = Date.now();
      const inCooldown = now < this.cooldownUntil;

      if (isPrayer) {
        // Fast rise: reaches 0.70 in ~2 consecutive frames (~360ms)
        this.confidence = Math.min(1.0, this.confidence + 0.40);

        const pct = Math.round(this.confidence * 100);
        this._setStatus(`Namaste pose detected (${pct}%)`);

        // Update devotional gauge in UI live
        const bar = document.getElementById("bar-devotional");
        const val = document.getElementById("val-devotional");
        if (bar) bar.style.width = `${pct}%`;
        if (val) val.textContent = `${pct}%`;

        if (!inCooldown && this.confidence >= this.triggerThreshold && this.lastEmitted !== "devotional") {
          this.lastEmitted = "devotional";
          this.cooldownUntil = now + 6000; // 6s cooldown before retriggering
          this._setStatus("Namaste! Switched to Devotional Music");

          if (typeof this.onGestureDetected === "function") {
            this.onGestureDetected("devotional", 0.95);
          }
        }
      } else {
        // Hands detected but NOT in prayer (e.g. downward hands, typing, casual gestures)
        // Rapid drop so false positives or stale statuses do not linger
        this.confidence = Math.max(0, this.confidence - 0.35);

        if (this.confidence === 0) {
          this._setStatus("");
          this.lastEmitted = null;
          const bar = document.getElementById("bar-devotional");
          const val = document.getElementById("val-devotional");
          if (bar) bar.style.width = "0%";
          if (val) val.textContent = "—";
        }
      }

      // Draw hand skeleton on canvas
      this._drawHands(landmarks, isPrayer);
    }

    /**
     * Comprehensive Namaste / Prayer gesture evaluation:
     * - Strictly rejects downward hands (where fingertips are below wrists).
     * - Case 1: Two hands touching/close with fingertips pointing upwards.
     * - Case 2: One unified hand contour with tall vertical alignment.
     */
    _evaluatePrayerPose(landmarks) {
      if (!landmarks || landmarks.length === 0) return false;

      // ── STRICT DOWNWARD REJECTION ──────────────────────────────────────────
      // In MediaPipe coordinates: y=0 is TOP of frame, y=1 is BOTTOM.
      // If fingertip y >= wrist y, hands are pointing DOWNWARD or resting. Reject!
      for (let i = 0; i < landmarks.length; i++) {
        const h = landmarks[i];
        if (!h || h.length < 21) continue;
        const wristY = h[0].y;
        const middleTipY = h[12].y;
        const indexTipY = h[8].y;

        // If tips are at or below wrist level, it is a downward hand
        if (middleTipY >= wristY || indexTipY >= wristY) {
          return false;
        }
      }

      // ── CASE 1: Both hands detected ──────────────────────────────────────────
      if (landmarks.length >= 2) {
        const h1 = landmarks[0];
        const h2 = landmarks[1];

        // 1. Both hands' middle fingers (12) must be distinctly above wrists (0)
        const fingersUp1 = (h1[0].y - h1[12].y) > 0.08 && (h1[0].y - h1[8].y) > 0.06;
        const fingersUp2 = (h2[0].y - h2[12].y) > 0.08 && (h2[0].y - h2[8].y) > 0.06;
        if (!fingersUp1 || !fingersUp2) return false;

        // 2. Wrists must be close horizontally and vertically
        const wristDistX = Math.abs(h1[0].x - h2[0].x);
        const wristDistY = Math.abs(h1[0].y - h2[0].y);
        const wristsClose = wristDistX < 0.28 && wristDistY < 0.20;

        // 3. Fingertips must be close together (palms joined)
        const tipDistX = Math.abs(h1[12].x - h2[12].x);
        const tipDistY = Math.abs(h1[12].y - h2[12].y);
        const tipsClose = tipDistX < 0.24 && tipDistY < 0.20;

        // 4. Position: in front of upper body / chest / chin
        const avgY = (h1[0].y + h2[0].y) / 2;
        const reasonableHeight = avgY > 0.15 && avgY < 0.92;

        if (wristsClose && tipsClose && reasonableHeight) {
          return true;
        }

        // Alternative: Centroid closeness
        const c1 = this._centroid(h1);
        const c2 = this._centroid(h2);
        const centerDist = Math.hypot(c1.x - c2.x, c1.y - c2.y);
        if (centerDist < 0.22 && fingersUp1 && fingersUp2 && reasonableHeight) {
          return true;
        }
      }

      // ── CASE 2: One unified hand detected (palms firmly pressed together) ────
      if (landmarks.length === 1) {
        const h = landmarks[0];

        // Middle tip (12), Index tip (8), and Ring tip (16) must all be distinctly above wrist (0)
        const middleUp = (h[0].y - h[12].y) > 0.14;
        const indexUp  = (h[0].y - h[8].y) > 0.10;
        const ringUp   = (h[0].y - h[16].y) > 0.10;
        if (!middleUp || !indexUp || !ringUp) return false;

        // Vertically oriented: middle tip x roughly aligned with wrist x (not horizontal)
        const isVertical = Math.abs(h[12].x - h[0].x) < 0.18;

        // Centered horizontally: prayer is done in front of the chest / center column
        const isCentered = h[0].x > 0.18 && h[0].x < 0.82;

        // Height: between chin and lower chest
        const isChestLevel = h[12].y > 0.12 && h[0].y < 0.94 && h[0].y > 0.28;

        if (isVertical && isCentered && isChestLevel) {
          return true;
        }
      }

      return false;
    }

    _centroid(landmarks) {
      const n = landmarks.length;
      return landmarks.reduce(
        (acc, lm) => ({ x: acc.x + lm.x / n, y: acc.y + lm.y / n }),
        { x: 0, y: 0 }
      );
    }

    _drawHands(landmarksList, isPrayer) {
      if (!this.canvas || !this.video) return;
      const ctx = this.canvas.getContext("2d");

      // Match canvas internal resolution to client dimensions
      const W = (this.canvas.width = this.video.clientWidth || 380);
      const H = (this.canvas.height = this.video.clientHeight || 250);

      ctx.clearRect(0, 0, W, H);

      if (!landmarksList || landmarksList.length === 0) return;

      // Color scheme: Glowing Saffron/Amber when in prayer, Cyan when hands tracked
      const strokeColor = isPrayer ? "#f59e0b" : "rgba(56, 189, 248, 0.85)";
      const pointColor = isPrayer ? "#fbbf24" : "rgba(186, 230, 253, 0.95)";
      const lineWidth = isPrayer ? 3 : 2;

      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4],       // thumb
        [0, 5], [5, 6], [6, 7], [7, 8],       // index
        [0, 9], [9, 10], [10, 11], [11, 12],  // middle
        [0, 13], [13, 14], [14, 15], [15, 16],// ring
        [0, 17], [17, 18], [18, 19], [19, 20],// pinky
        [5, 9], [9, 13], [13, 17]             // palm base
      ];

      landmarksList.forEach((landmarks) => {
        // Draw bone connections
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";

        connections.forEach(([i, j]) => {
          ctx.beginPath();
          ctx.moveTo(landmarks[i].x * W, landmarks[i].y * H);
          ctx.lineTo(landmarks[j].x * W, landmarks[j].y * H);
          ctx.stroke();
        });

        // Draw joint landmarks
        ctx.fillStyle = pointColor;
        landmarks.forEach((pt, idx) => {
          const radius = (idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20) ? 4 : 2.5;
          ctx.beginPath();
          ctx.arc(pt.x * W, pt.y * H, radius, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // If prayer detected, draw a small banner directly on canvas
      if (isPrayer) {
        ctx.save();
        ctx.scale(-1, 1); // Flip text back since canvas is CSS mirrored
        ctx.font = "600 12px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "#f59e0b";
        ctx.textAlign = "center";
        ctx.fillText("NAMASTE PRAYER DETECTED", -W / 2, 28);
        ctx.restore();
      }
    }

    _setStatus(msg) {
      if (this.statusEl) {
        this.statusEl.textContent = msg;
        this.statusEl.style.display = msg ? "block" : "none";
      }
    }
  }

  global.GestureDetector = GestureDetector;
})(window);
