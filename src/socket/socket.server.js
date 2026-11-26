const { Server } = require('socket.io');
const { chatWithDJ, generateMoodDJCommentary } = require('../services/ai.service');
const { getTracksForMood } = require('../services/music.service');

const ALLOWED_MOODS = new Set([
  'happy', 'sad', 'neutral', 'surprised', 'angry', 'fear', 'disgusted', 'devotional'
]);

function setupSocketServer(httpServer) {
  const allowedOrigin = process.env.APP_ORIGIN || true;
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigin,
      methods: ["GET", "POST"],
      credentials: true
    },
    maxHttpBufferSize: 1e5 // 100 KB max payload
  });

  io.on('connection', (socket) => {
    let currentMood = 'neutral';
    let lastMsgTs = 0;

    // Conversational AI DJ
    socket.on('ai-message', async (message) => {
      if (typeof message !== 'string') return;
      const now = Date.now();
      if (now - lastMsgTs < 800) return; // Per-socket rate guard
      lastMsgTs = now;

      const cleanMsg = message.trim().slice(0, 500);
      if (!cleanMsg) return;

      try {
        const reply = await chatWithDJ(cleanMsg, currentMood);
        socket.emit('ai-message-response', {
          role: 'dj',
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } catch (err) {
        socket.emit('ai-message-response', {
          role: 'dj',
          content: "Sorry, I lost the audio signal for a moment! Try asking again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }
    });

    // Real-time emotion update from camera detector
    socket.on('emotion-detected', async (payload = {}) => {
      const rawEmotion = typeof payload?.emotion === 'string' ? payload.emotion.toLowerCase() : 'neutral';
      currentMood = ALLOWED_MOODS.has(rawEmotion) ? rawEmotion : 'neutral';
      const confidence = Math.max(0, Math.min(1, Number(payload?.confidence) || 0.8));

      try {
        const [commentary, recommendations] = await Promise.all([
          generateMoodDJCommentary(currentMood, confidence),
          getTracksForMood(currentMood, 10)
        ]);

        socket.emit('dj-mood-reaction', {
          emotion: currentMood,
          confidence,
          commentary,
          recommendations
        });
      } catch (e) {
        console.error("Socket emotion-detected error:", e.message);
      }
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

module.exports = setupSocketServer;
