require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { connectDB } = require('./src/db/db');
const setupSocketServer = require('./src/socket/socket.server');

const PORT = process.env.PORT || 3000;
const httpServer = http.createServer(app);

// Setup Socket.IO
setupSocketServer(httpServer);

// Connect to Database (with automatic graceful fallback)
connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🎶 Face Expression Music Player Server Running!`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🤖 AI Mood DJ: Active`);
    console.log(`📸 Face Detection: Ready with local models`);
    console.log(`===============================================`);
  });
}).catch(err => {
  console.error("Fatal startup error:", err);
});
