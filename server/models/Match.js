const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  players: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String,
    character: String,
    finalHp: Number,
    damageDealt: Number,
    actionsUsed: [String]
  }],
  winner: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String
  },
  loser: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String
  },
  gameMode: {
    type: String,
    enum: ['vsComputer', 'vsFriend'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', null],
    default: null
  },
  roomCode: {
    type: String,
    default: null
  },
  duration: Number,
  xpAwarded: {
    winner: { type: Number, default: 0 },
    loser: { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['pending', 'inProgress', 'completed', 'abandoned'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('Match', matchSchema);
