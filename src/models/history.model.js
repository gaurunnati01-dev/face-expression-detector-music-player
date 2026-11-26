const mongoose = require('mongoose');
const { memoryStore } = require('../db/db');

const historySchema = new mongoose.Schema({
  userId: { type: String, default: 'guest' },
  emotion: { type: String, required: true },
  confidence: { type: Number, default: 0 },
  songTitle: { type: String },
  artist: { type: String },
  songId: { type: String }
}, {
  timestamps: true
});

let MongooseHistory;
try {
  MongooseHistory = mongoose.model("History", historySchema);
} catch (e) {
  MongooseHistory = mongoose.models.History;
}

class HistoryRepository {
  static async logDetection({ userId = 'guest', emotion, confidence, songTitle, artist, songId }) {
    if (mongoose.connection.readyState === 1) {
      return await MongooseHistory.create({
        userId, emotion, confidence, songTitle, artist, songId
      });
    }
    const item = {
      _id: "hist_" + Date.now(),
      userId,
      emotion,
      confidence,
      songTitle,
      artist,
      songId,
      createdAt: new Date()
    };
    memoryStore.history.unshift(item);
    if (memoryStore.history.length > 200) memoryStore.history.pop();
    return item;
  }

  static async getRecent(userId = 'guest', limit = 20) {
    if (mongoose.connection.readyState === 1) {
      return await MongooseHistory.find({ userId }).sort({ createdAt: -1 }).limit(limit);
    }
    return memoryStore.history
      .filter(h => h.userId === userId || userId === 'all')
      .slice(0, limit);
  }

  static async getEmotionStats(userId = 'guest') {
    let records = [];
    if (mongoose.connection.readyState === 1) {
      records = await MongooseHistory.find(userId === 'all' ? {} : { userId }).limit(100);
    } else {
      records = memoryStore.history.filter(h => userId === 'all' || h.userId === userId);
    }

    const counts = {
      happy: 0,
      sad: 0,
      neutral: 0,
      surprised: 0,
      angry: 0,
      fear: 0,
      disgusted: 0,
      devotional: 0
    };

    records.forEach(r => {
      const e = (r.emotion || "neutral").toLowerCase();
      if (counts[e] !== undefined) {
        counts[e]++;
      } else {
        counts.neutral++;
      }
    });

    const total = records.length || 1;
    const percentages = {};
    Object.keys(counts).forEach(k => {
      percentages[k] = Math.round((counts[k] / total) * 100);
    });

    return { counts, percentages, total: records.length };
  }
}

module.exports = {
  MongooseHistory,
  HistoryRepository
};
