const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },
  host: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String,
    socketId: String,
    character: String,
    ready: { type: Boolean, default: false }
  },
  opponent: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String,
    socketId: String,
    character: String,
    ready: { type: Boolean, default: false }
  },
  status: {
    type: String,
    enum: ['waiting', 'ready', 'playing', 'completed'],
    default: 'waiting'
  },
  winner: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true
  }
});

roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Room', roomSchema);
