const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  totalXP: {
    type: Number,
    default: 0
  },
  rank: {
    type: Number,
    default: 0
  },
  wins: {
    type: Number,
    default: 0
  },
  losses: {
    type: Number,
    default: 0
  },
  winRate: {
    type: Number,
    default: 0
  },
  matchesPlayed: {
    type: Number,
    default: 0
  },
  favoriteCharacter: {
    type: String,
    default: null
  },
  longestWinStreak: {
    type: Number,
    default: 0
  },
  currentWinStreak: {
    type: Number,
    default: 0
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

scoreSchema.index({ rank: -1 });
scoreSchema.index({ totalXP: -1 });
scoreSchema.index({ user: 1 }, { unique: true });

module.exports = mongoose.model('Score', scoreSchema);
