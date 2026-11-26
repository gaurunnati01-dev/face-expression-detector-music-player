const { Server } = require('socket.io');
const { chatWithDJ, generateMoodDJCommentary } = require('../services/ai.service');
const { getTracksForMood } = require('../services/music.service');

function setupSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    let currentMood = 'neutral';

    // Conversational AI DJ
    socket.on('ai-message', async (message) => {
      try {
        const reply = await chatWithDJ(message, currentMood);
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
    // FIX: Use iTunes-based getTracksForMood instead of local catalog with fake URLs
    socket.on('emotion-detected', async ({ emotion, confidence }) => {
      currentMood = emotion || 'neutral';
      try {
        const commentary = await generateMoodDJCommentary(currentMood, confidence);
        // Use real iTunes tracks (not local Pixabay catalog)
        const recommendations = await getTracksForMood(currentMood, 10);

        socket.emit('dj-mood-reaction', {
          emotion: currentMood,
          confidence,
          commentary,
          recommendations
        });
      } catch (e) {
        console.error("Socket emotion-detected error:", e);
      }
    });

    socket.on('disconnect', () => {
      // client disconnected
    });
  });

  return io;
}

module.exports = setupSocketServer;
