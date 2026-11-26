/**
 * AURA SYNC — FACE EXPRESSION RECOGNITION DETECTOR
 * Implements face-api.js TinyFaceDetector and FaceExpressionNet
 * Loaded directly from local /models/ directory
 */

(function (global) {
  class FaceExpressionDetector {
    constructor(options = {}) {
      this.video = document.getElementById("webcamVideo");
      this.canvas = document.getElementById("faceCanvas");
      this.statusEl = document.getElementById("detectorStatus");
      this.placeholder = document.getElementById("cameraPlaceholder");
      
      this.isModelLoaded = false;
      this.isDetecting = false;
      this.stream = null;
      this.detectIntervalId = null;

      // Emotion state tracking & debounce
      // pendingEmotion: emotion we're accumulating consecutive reads for
      // consecutiveCount: how many times we've seen pendingEmotion in a row
      // lastTriggeredEmotion: last emotion that was actually emitted to the app
      this.currentEmotion = "neutral";
      this.confidence = 0;
      this.pendingEmotion = null;
      this.lastTriggeredEmotion = null;
      this.consecutiveCount = 0;
      this.debounceThreshold = 3; // Require 3 consecutive strong readings to trigger
      this.lockedUntil = 0;

      this.onEmotionDetected = options.onEmotionDetected || null;
      this.onProbabilities = options.onProbabilities || null;
    }

    lockMood(mood, durationMs = 15000) {
      this.lockedUntil = Date.now() + durationMs;
      this.lastTriggeredEmotion = mood;
      this.currentEmotion = mood;
      this.pendingEmotion = mood;
      this.consecutiveCount = 0;
      this.updateStatus(`Locked to ${mood.toUpperCase()} (${Math.round(durationMs / 1000)}s)`);
    }

    async loadModels() {
      if (this.isModelLoaded) return true;
      this.updateStatus("Loading AI face models...");

      try {
        const MODEL_URL = "/models";
        // Check if faceapi is globally available
        if (typeof faceapi === "undefined") {
          throw new Error("face-api.js library not loaded");
        }

        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);

        this.isModelLoaded = true;
        this.updateStatus("AI Models Loaded. Ready.");
        return true;
      } catch (err) {
        console.error("Error loading face-api models:", err);
        this.updateStatus("Model load failed. Check /models.");
        return false;
      }
    }

    async startCamera() {
      if (!this.isModelLoaded) {
        const ok = await this.loadModels();
        if (!ok) return false;
      }

      this.updateStatus("Accessing webcam...");

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user"
          },
          audio: false
        });

        this.video.srcObject = this.stream;
        if (this.placeholder) this.placeholder.style.display = "none";

        return new Promise((resolve) => {
          this.video.onloadedmetadata = () => {
            this.video.play();
            this.startDetectionLoop();
            this.updateStatus("Face Radar Active");
            resolve(true);
          };
        });
      } catch (err) {
        console.error("Camera access error:", err);
        this.updateStatus("Camera permission denied or not found.");
        return false;
      }
    }

    stopCamera() {
      if (this.detectIntervalId) {
        clearInterval(this.detectIntervalId);
        this.detectIntervalId = null;
      }

      if (this.stream) {
        this.stream.getTracks().forEach((track) => track.stop());
        this.stream = null;
      }

      if (this.video) {
        this.video.srcObject = null;
      }

      if (this.placeholder) this.placeholder.style.display = "flex";
      this.clearCanvas();
      this.isDetecting = false;
      this.updateStatus("Camera paused.");
    }

    startDetectionLoop() {
      if (this.detectIntervalId) clearInterval(this.detectIntervalId);
      this.isDetecting = true;

      // Scan every 500ms as per architectural recommendation
      this.detectIntervalId = setInterval(async () => {
        if (!this.isDetecting || !this.video || this.video.paused || this.video.ended) return;
        await this.detectFrame();
      }, 500);
    }

    async detectFrame() {
      if (!this.video || this.video.videoWidth === 0) return null;

      try {
        const displaySize = {
          width: this.video.clientWidth || 380,
          height: this.video.clientHeight || 250
        };

        if (this.canvas) {
          faceapi.matchDimensions(this.canvas, displaySize);
        }

        const detections = await faceapi
          .detectAllFaces(this.video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.3 }))
          .withFaceExpressions();

        if (detections && detections.length > 0) {
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          this.drawCanvas(resizedDetections);
          this.processExpressions(detections[0].expressions);
          return detections[0].expressions;
        } else {
          this.clearCanvas();
          this.updateStatus("Looking for face in frame...");
          return null;
        }
      } catch (err) {
        console.warn("Detection frame exception:", err);
        return null;
      }
    }

    drawCanvas(resizedDetections) {
      if (!this.canvas) return;
      const ctx = this.canvas.getContext("2d");
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Draw custom cyberpunk style bounding box
      resizedDetections.forEach((det) => {
        const { box } = det.detection;
        ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue("--mood-accent").trim() || "#06b6d4";
        ctx.lineWidth = 2;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        // Corner accents
        const cornerLen = 15;
        ctx.lineWidth = 4;
        // Top-left
        ctx.beginPath();
        ctx.moveTo(box.x, box.y + cornerLen);
        ctx.lineTo(box.x, box.y);
        ctx.lineTo(box.x + cornerLen, box.y);
        ctx.stroke();

        // Top-right
        ctx.beginPath();
        ctx.moveTo(box.x + box.width - cornerLen, box.y);
        ctx.lineTo(box.x + box.width, box.y);
        ctx.lineTo(box.x + box.width, box.y + cornerLen);
        ctx.stroke();
      });
    }

    clearCanvas() {
      if (!this.canvas) return;
      const ctx = this.canvas.getContext("2d");
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    processExpressions(expressions) {
      // If locked (e.g. devotional gesture or manual station switch), don't let face readings overwrite
      if (this.lockedUntil && Date.now() < this.lockedUntil) {
        if (typeof this.onProbabilities === "function") {
          this.onProbabilities(expressions, this.lastTriggeredEmotion || "devotional", 100);
        }
        return;
      }

      // Find emotion with maximum probability
      let dominant = "neutral";
      let maxScore = 0;

      const keys = ["happy", "sad", "neutral", "surprised", "angry", "fearful", "disgusted"];
      keys.forEach((key) => {
        const val = expressions[key] || 0;
        if (val > maxScore) {
          maxScore = val;
          dominant = key;
        }
      });

      // Normalize naming (fearful → fear)
      if (dominant === "fearful") dominant = "fear";

      this.currentEmotion = dominant;
      this.confidence = Math.round(maxScore * 100);

      this.updateStatus(`Detected: ${dominant.toUpperCase()} (${this.confidence}%)`);

      // Broadcast probabilities to UI always
      if (typeof this.onProbabilities === "function") {
        this.onProbabilities(expressions, dominant, this.confidence);
      }

      // --- FIXED debounce logic ---
      // We accumulate consecutive readings of the SAME candidate emotion.
      // Once it hits the threshold AND confidence is high enough, we emit.
      if (dominant === this.pendingEmotion) {
        // Same emotion again — keep accumulating
        this.consecutiveCount++;
      } else {
        // Different emotion — start fresh accumulation for the new one
        this.pendingEmotion = dominant;
        this.consecutiveCount = 1;
      }

      // Fire only when: enough consecutive reads AND confidence is strong AND it's different from last trigger
      if (
        this.consecutiveCount >= this.debounceThreshold &&
        maxScore > 0.55 &&
        dominant !== this.lastTriggeredEmotion
      ) {
        this.lastTriggeredEmotion = dominant;
        this.consecutiveCount = 0;
        if (typeof this.onEmotionDetected === "function") {
          this.onEmotionDetected(dominant, maxScore);
        }
      }
    }

    updateStatus(msg) {
      if (this.statusEl) {
        this.statusEl.textContent = msg;
      }
    }
  }

  global.FaceExpressionDetector = FaceExpressionDetector;
})(window);
