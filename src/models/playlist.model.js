const mongoose = require('mongoose');
const { memoryStore } = require('../db/db');

const playlistSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  mood: { type: String, default: "all" },
  songs: [{ type: String }],
  isPublic: { type: Boolean, default: true }
}, {
  timestamps: true
});

let MongoosePlaylist;
try {
  MongoosePlaylist = mongoose.model("Playlist", playlistSchema);
} catch (e) {
  MongoosePlaylist = mongoose.models.Playlist;
}

class PlaylistRepository {
  static async createPlaylist(data) {
    if (mongoose.connection.readyState === 1) {
      return await MongoosePlaylist.create(data);
    }
    const pl = {
      _id: "pl_" + Date.now(),
      createdAt: new Date(),
      songs: [],
      ...data
    };
    memoryStore.playlists.push(pl);
    return pl;
  }

  static async getUserPlaylists(userId) {
    if (mongoose.connection.readyState === 1) {
      return await MongoosePlaylist.find({ $or: [{ userId }, { isPublic: true }] });
    }
    return memoryStore.playlists.filter(p => p.userId === userId || p.isPublic);
  }
}

module.exports = {
  MongoosePlaylist,
  PlaylistRepository
};
