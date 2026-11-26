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

// Universal Repository interface
class UserRepository {
  static async findByEmail(email) {
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.findOne({ email });
    }
    return memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  static async findByUsernameOrEmail(username, email) {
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
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.findById(id);
    }
    return memoryStore.users.find(u => String(u._id) === String(id)) || null;
  }

  static async create(userData) {
    if (mongoose.connection.readyState === 1) {
      return await MongooseUser.create(userData);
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
  UserRepository
};
