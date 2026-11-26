const mongoose = require('mongoose');

// In-memory / JSON fallback store for standalone running without MongoDB
const memoryStore = {
  users: [],
  history: [],
  playlists: [],
  isMemoryFallback: false
};

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/face_music_player";

  try {
    // Attempt Mongoose connection with 3-second timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log("MongoDB connected successfully to:", uri);
  } catch (err) {
    console.warn("MongoDB connection failed or unavailable:", err.message);
    console.log("Activating In-Memory / Local Storage Fallback Mode - app is fully functional!");
    memoryStore.isMemoryFallback = true;
  }
}

module.exports = {
  connectDB,
  memoryStore
};
