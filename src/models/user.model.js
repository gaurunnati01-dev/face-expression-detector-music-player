const mongoose = require('mongoose');
const { memoryStore } = require('../db/db');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: "🎵" },
  favorites: [{ type: String }],
  preferences: {
    defaultMood: { type: String, default: "neutral" },
    autoScan: { type: Boolean, default: true },
    scanInterval: { type: Number, default: 5 }
  }
}, {
  timestamps: true
});

let MongooseUser;
try {
  MongooseUser = mongoose.model("User", userSchema);
} catch (e) {
  MongooseUser = mongoose.models.User;
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  return {
    _id: obj._id,
    id: String(obj._id),
    username: obj.username,
    avatar: obj.avatar || "🎵",
    favorites: Array.isArray(obj.favorites) ? obj.favorites : [],
    preferences: obj.preferences || { defaultMood: "neutral", autoScan: true, scanInterval: 5 }
  };
}

// Universal Repository interface
class UserRepository {
  static async findByEmail(email) {
    if (typeof email !== 'string') return null;
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.findOne({ email });
    }
    return memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  static async findByUsernameOrEmail(username, email) {
    if (typeof username !== 'string' || typeof email !== 'string') return null;
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.findOne({
        $or: [{ username }, { email }]
      });
    }
    return memoryStore.users.find(
      u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    ) || null;
  }

  static async findById(id) {
    if (!id) return null;
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.findById(id).select('-password');
    }
    const user = memoryStore.users.find(u => String(u._id) === String(id)) || null;
    return user ? sanitizeUser(user) : null;
  }

  static async create(userData) {
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.create(userData);
    }
    // Cap in-memory users to prevent unbounded memory growth in standalone mode
    if (memoryStore.users.length >= 1000) {
      const oldestGuestIdx = memoryStore.users.findIndex(u => String(u.email).endsWith('@demo.local'));
      if (oldestGuestIdx !== -1) memoryStore.users.splice(oldestGuestIdx, 1);
      else memoryStore.users.shift();
    }
    const newUser = {
      _id: "user_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      favorites: [],
      preferences: { defaultMood: "neutral", autoScan: true, scanInterval: 5 },
      avatar: "🎵",
      createdAt: new Date(),
      ...userData
    };
    memoryStore.users.push(newUser);
    return newUser;
  }

  static async toggleFavorite(userId, songId) {
    if (typeof songId !== 'string' || !songId.trim()) return [];
    if (mongoose.connection.readyState === 1) {
      const user = await MongooseUser.findById(userId);
      if (!user) return [];
      const index = user.favorites.indexOf(songId);
      if (index === -1) {
        user.favorites.push(songId);
      } else {
        user.favorites.splice(index, 1);
      }
      await user.save();
      return user.favorites;
    }
    const user = memoryStore.users.find(u => String(u._id) === String(userId));
    if (!user) return [];
    if (!user.favorites) user.favorites = [];
    const idx = user.favorites.indexOf(songId);
    if (idx === -1) {
      user.favorites.push(songId);
    } else {
      user.favorites.splice(idx, 1);
    }
    return user.favorites;
  }
}

module.exports = {
  MongooseUser,
  UserRepository,
  sanitizeUser
};
