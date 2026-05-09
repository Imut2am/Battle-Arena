const { CHARACTERS } = require('../models/Character');
const Match = require('../models/Match');
const User = require('../models/User');
const Score = require('../models/Score');

exports.getCharacters = (req, res) => {
  res.json(CHARACTERS);
};

exports.getCharacter = (req, res) => {
  const character = CHARACTERS.find(c => c.name.toLowerCase() === req.params.name.toLowerCase());
  if (!character) {
    return res.status(404).json({ message: 'Character not found' });
  }
  res.json(character);
};

exports.saveMatch = async (matchData) => {
  try {
    const match = new Match(matchData);
    await match.save();
    return match;
  } catch (error) {
    console.error('Error saving match:', error);
    return null;
  }
};

exports.updateUserStats = async (userId, won, xpGained) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    user.stats.matchesPlayed += 1;
    if (won) {
      user.stats.wins += 1;
      user.stats.xp += xpGained;
    } else {
      user.stats.losses += 1;
      user.stats.xp += Math.floor(xpGained / 2);
    }

    const baseRank = 1000;
    const winRate = user.stats.wins / user.stats.matchesPlayed;
    user.stats.rank = Math.round(baseRank + (user.stats.wins * 10) - (user.stats.losses * 5) + (user.stats.xp / 100));

    await user.save();

    await Score.findOneAndUpdate(
      { user: userId },
      {
        totalXP: user.stats.xp,
        rank: user.stats.rank,
        wins: user.stats.wins,
        losses: user.stats.losses,
        matchesPlayed: user.stats.matchesPlayed,
        winRate: winRate,
        updatedAt: new Date()
      }
    );

    return user;
  } catch (error) {
    console.error('Error updating user stats:', error);
  }
};

exports.getMatchHistory = async (req, res) => {
  try {
    const matches = await Match.find({
      'players.userId': req.user.id
    })
    .sort({ createdAt: -1 })
    .limit(50);
    
    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const scores = await Score.find()
      .sort({ rank: -1 })
      .limit(50);
    
    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    const score = await Score.findOne({ user: req.user.id });
    
    res.json({ ...user.stats, score });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

class GameAI {
  constructor(difficulty = 'medium') {
    this.difficulty = difficulty;
    this.difficultySettings = {
      easy: { aggressiveness: 0.3, defensive: 0.5, healThreshold: 0.4 },
      medium: { aggressiveness: 0.5, defensive: 0.4, healThreshold: 0.3 },
      hard: { aggressiveness: 0.7, defensive: 0.3, healThreshold: 0.2 }
    };
  }

  chooseAction(player, opponent) {
    const settings = this.difficultySettings[this.difficulty];
    const hpPercent = player.currentHp / player.maxHp;
    const opponentHpPercent = opponent.currentHp / opponent.maxHp;
    const energyPercent = player.currentEnergy / player.maxEnergy;
    const random = Math.random();

    if (hpPercent < settings.healThreshold && energyPercent >= 0.2 && random < 0.4) {
      return 'heal';
    }

    if (player.shieldActive && random < 0.3) {
      return 'normalAttack';
    }

    if (energyPercent >= 1 && random < settings.aggressiveness && opponentHpPercent < 0.5) {
      return 'ultimate';
    }

    if (energyPercent >= 0.3 && random < 0.4) {
      return 'heavyAttack';
    }

    if (energyPercent >= 0.15 && random < settings.defensive) {
      return 'shield';
    }

    return 'normalAttack';
  }

  chooseCharacter() {
    const availableCharacters = CHARACTERS;
    return availableCharacters[Math.floor(Math.random() * availableCharacters.length)];
  }
}

exports.GameAI = GameAI;
