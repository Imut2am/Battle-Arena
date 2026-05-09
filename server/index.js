const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Room = require('./models/Room');
const { Character, CHARACTERS } = require('./models/Character');
const { saveMatch, updateUserStats, GameAI } = require('./controllers/gameController');
const { socketAuth } = require('./middleware/auth');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    auth: true
  }
});

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/game', require('./routes/game'));

const activeGames = new Map();
const playerSockets = new Map();
const socketToUser = new Map();

io.use(socketAuth);

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.user.id}`);
  playerSockets.set(socket.user.id, socket.id);
  socketToUser.set(socket.id, socket.user.id);

  socket.on('joinRoom', async ({ roomCode }) => {
    try {
      const room = await Room.findOne({ code: roomCode });
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      if (room.opponent && room.opponent.userId) {
        socket.emit('error', { message: 'Room is full' });
        return;
      }

      room.opponent = {
        userId: socket.user.id,
        username: socket.user.username,
        socketId: socket.id
      };
      await room.save();

      socket.join(roomCode);
      socket.roomCode = roomCode;

      io.to(roomCode).emit('playerJoined', {
        opponent: room.opponent
      });

      io.to(room.opponent.socketId).emit('roomReady', { room });
      
      if (room.host.character && room.opponent.character) {
        io.to(roomCode).emit('gameStart', {
          players: [room.host, room.opponent]
        });
        startMultiplayerGame(roomCode, room);
      }
    } catch (error) {
      socket.emit('error', { message: 'Failed to join room' });
    }
  });

  socket.on('selectCharacter', async ({ roomCode, characterName }) => {
    try {
      const room = await Room.findOne({ code: roomCode });
      if (!room) return;

      const character = CHARACTERS.find(c => c.name === characterName);
      if (!character) return;

      if (room.host.userId.toString() === socket.user.id) {
        room.host.character = character;
        await room.save();
        socket.emit('characterSelected', { character, role: 'host' });
      } else if (room.opponent && room.opponent.userId && room.opponent.userId.toString() === socket.user.id) {
        room.opponent.character = character;
        await room.save();
        socket.emit('characterSelected', { character, role: 'opponent' });
      }

      if (room.host.character && room.opponent && room.opponent.character) {
        room.status = 'ready';
        await room.save();
        
        io.to(roomCode).emit('gameStart', {
          host: { ...room.host },
          opponent: { ...room.opponent }
        });
        
        startMultiplayerGame(roomCode, room);
      }
    } catch (error) {
      console.error('Error selecting character:', error);
    }
  });

  socket.on('createRoom', async () => {
    try {
      const roomCode = generateRoomCode();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      const room = new Room({
        code: roomCode,
        host: {
          userId: socket.user.id,
          username: socket.user.username,
          socketId: socket.id
        },
        expiresAt
      });
      await room.save();

      socket.join(roomCode);
      socket.roomCode = roomCode;

      socket.emit('roomCreated', { roomCode, room });
    } catch (error) {
      socket.emit('error', { message: 'Failed to create room' });
    }
  });

  socket.on('action', async ({ roomCode, action, target }) => {
    const game = activeGames.get(roomCode);
    if (!game) return;

    const player = game.players.find(p => p.socketId === socket.id);
    if (!player || player.socketId !== socket.id) return;
    if (game.currentTurn !== player.role) return;

    const opponent = game.players.find(p => p.socketId !== socket.id);
    const result = processAction(player, opponent, action, target);
    
    game.turnCount++;
    game.currentTurn = opponent.role;
    game.history.push({ player: player.username, action, result });

    io.to(roomCode).emit('actionResult', {
      action,
      player,
      opponent,
      result,
      turnCount: game.turnCount,
      currentTurn: game.currentTurn
    });

    if (opponent.currentHp <= 0) {
      endGame(roomCode, player, opponent, game);
    } else if (game.turnCount >= 50) {
      const winner = player.currentHp > opponent.currentHp ? player : opponent;
      const loser = player.currentHp > opponent.currentHp ? opponent : player;
      endGame(roomCode, winner, loser, game);
    }
  });

  socket.on('disconnect', async () => {
    console.log(`User disconnected: ${socket.user.id}`);
    playerSockets.delete(socket.user.id);
    socketToUser.delete(socket.id);

    try {
      const room = await Room.findOne({
        $or: [
          { 'host.socketId': socket.id },
          { 'opponent.socketId': socket.id }
        ],
        status: { $in: ['waiting', 'ready'] }
      });

      if (room) {
        await room.deleteOne();
        io.to(room.code).emit('opponentLeft');
      }

      const activeRoom = await Room.findOne({
        $or: [
          { 'host.socketId': socket.id },
          { 'opponent.socketId': socket.id }
        ],
        status: 'playing'
      });

      if (activeRoom) {
        const winnerSocketId = activeRoom.host.socketId === socket.id 
          ? activeRoom.opponent.socketId 
          : activeRoom.host.socketId;
        
        io.to(activeRoom.code).emit('opponentDisconnected', {
          winnerSocketId
        });

        activeRoom.status = 'abandoned';
        await activeRoom.save();
      }
    } catch (error) {
      console.error('Error handling disconnect:', error);
    }
  });
});

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

async function startMultiplayerGame(roomCode, room) {
  const game = {
    roomCode,
    players: [
      {
        socketId: room.host.socketId,
        userId: room.host.userId,
        username: room.host.username,
        role: 'host',
        character: room.host.character,
        currentHp: room.host.character.stats.maxHp,
        maxHp: room.host.character.stats.maxHp,
        currentEnergy: 100,
        maxEnergy: 100,
        shieldActive: false,
        shieldDuration: 0
      },
      {
        socketId: room.opponent.socketId,
        userId: room.opponent.userId,
        username: room.opponent.username,
        role: 'opponent',
        character: room.opponent.character,
        currentHp: room.opponent.character.stats.maxHp,
        maxHp: room.opponent.character.stats.maxHp,
        currentEnergy: 100,
        maxEnergy: 100,
        shieldActive: false,
        shieldDuration: 0
      }
    ],
    currentTurn: 'host',
    turnCount: 0,
    history: [],
    startTime: Date.now()
  };

  activeGames.set(roomCode, game);

  io.to(roomCode).emit('gameState', {
    players: game.players.map(p => ({
      username: p.username,
      role: p.role,
      character: p.character,
      currentHp: p.currentHp,
      maxHp: p.maxHp,
      currentEnergy: p.currentEnergy,
      maxEnergy: p.maxEnergy
    })),
    currentTurn: game.currentTurn,
    turnCount: game.turnCount
  });
}

function processAction(player, opponent, action, target) {
  let result = {
    damage: 0,
    healing: 0,
    shieldBoost: 0,
    energyCost: 0,
    message: '',
    success: true
  };

  switch (action) {
    case 'normalAttack':
      let baseDamage = player.character.abilities.normalAttack.damage;
      let finalDamage = calculateDamage(baseDamage, player, opponent);
      opponent.currentHp = Math.max(0, opponent.currentHp - finalDamage);
      player.currentEnergy = Math.min(player.maxEnergy, player.currentEnergy + 10);
      result.damage = finalDamage;
      result.message = `${player.character.abilities.normalAttack.name} deals ${finalDamage} damage!`;
      break;

    case 'heavyAttack':
      if (player.currentEnergy < player.character.abilities.heavyAttack.energyCost) {
        result.success = false;
        result.message = 'Not enough energy!';
        return result;
      }
      player.currentEnergy -= player.character.abilities.heavyAttack.energyCost;
      let heavyDamage = calculateDamage(player.character.abilities.heavyAttack.damage, player, opponent);
      opponent.currentHp = Math.max(0, opponent.currentHp - heavyDamage);
      result.damage = heavyDamage;
      result.energyCost = player.character.abilities.heavyAttack.energyCost;
      result.message = `${player.character.abilities.heavyAttack.name} deals ${heavyDamage} damage!`;
      break;

    case 'heal':
      if (player.currentEnergy < player.character.abilities.heal.energyCost) {
        result.success = false;
        result.message = 'Not enough energy!';
        return result;
      }
      player.currentEnergy -= player.character.abilities.heal.energyCost;
      let healAmount = player.character.abilities.heal.healing;
      player.currentHp = Math.min(player.maxHp, player.currentHp + healAmount);
      result.healing = healAmount;
      result.energyCost = player.character.abilities.heal.energyCost;
      result.message = `${player.character.abilities.heal.name} heals ${healAmount} HP!`;
      break;

    case 'shield':
      if (player.currentEnergy < player.character.abilities.shield.energyCost) {
        result.success = false;
        result.message = 'Not enough energy!';
        return result;
      }
      player.currentEnergy -= player.character.abilities.shield.energyCost;
      player.shieldActive = true;
      player.shieldDuration = player.character.abilities.shield.duration;
      result.shieldBoost = player.character.abilities.shield.defenseBoost;
      result.energyCost = player.character.abilities.shield.energyCost;
      result.message = `${player.character.abilities.shield.name} activated for ${player.character.abilities.shield.duration} turns!`;
      break;

    case 'ultimate':
      if (player.currentEnergy < player.character.abilities.ultimate.energyCost) {
        result.success = false;
        result.message = 'Not enough energy!';
        return result;
      }
      player.currentEnergy -= player.character.abilities.ultimate.energyCost;
      let ultimateDamage = calculateDamage(player.character.abilities.ultimate.damage, player, opponent);
      opponent.currentHp = Math.max(0, opponent.currentHp - ultimateDamage);
      result.damage = ultimateDamage;
      result.energyCost = player.character.abilities.ultimate.energyCost;
      result.message = `${player.character.abilities.ultimate.name} deals ${ultimateDamage} damage!`;
      break;
  }

  if (player.shieldDuration > 0) {
    player.shieldDuration--;
    if (player.shieldDuration === 0) {
      player.shieldActive = false;
    }
  }

  opponent.currentEnergy = Math.min(opponent.maxEnergy, opponent.currentEnergy + 8);

  return result;
}

function calculateDamage(baseDamage, attacker, defender) {
  let damage = baseDamage;
  
  const attackStat = attacker.character.stats.attack / 100;
  damage *= (0.8 + attackStat * 0.4);
  
  if (defender.shieldActive) {
    const defenseStat = defender.character.stats.defense / 100;
    damage *= (1 - defenseStat * 0.6);
  } else {
    const defenseStat = defender.character.stats.defense / 100;
    damage *= (1 - defenseStat * 0.3);
  }
  
  const variance = 0.9 + Math.random() * 0.2;
  damage *= variance;
  
  return Math.round(damage);
}

async function endGame(roomCode, winner, loser, game) {
  game.endTime = Date.now();
  game.duration = game.endTime - game.startTime;
  
  const xpWinner = calculateXP(game.duration, true);
  const xpLoser = calculateXP(game.duration, false);

  const matchData = {
    players: [
      {
        userId: winner.userId,
        username: winner.username,
        character: winner.character.name,
        finalHp: winner.currentHp,
        damageDealt: calculateDamageDealt(winner),
        actionsUsed: game.history.filter(h => h.player === winner.username).map(h => h.action)
      },
      {
        userId: loser.userId,
        username: loser.username,
        character: loser.character.name,
        finalHp: loser.currentHp,
        damageDealt: calculateDamageDealt(loser),
        actionsUsed: game.history.filter(h => h.player === loser.username).map(h => h.action)
      }
    ],
    winner: {
      userId: winner.userId,
      username: winner.username
    },
    loser: {
      userId: loser.userId,
      username: loser.username
    },
    gameMode: 'vsFriend',
    roomCode,
    duration: game.duration,
    xpAwarded: {
      winner: xpWinner,
      loser: xpLoser
    },
    status: 'completed',
    completedAt: new Date()
  };

  await saveMatch(matchData);
  await updateUserStats(winner.userId, true, xpWinner);
  await updateUserStats(loser.userId, false, xpLoser);

  io.to(roomCode).emit('gameEnd', {
    winner: {
      username: winner.username,
      userId: winner.userId,
      character: winner.character.name,
      finalHp: winner.currentHp
    },
    loser: {
      username: loser.username,
      userId: loser.userId,
      character: loser.character.name,
      finalHp: loser.currentHp
    },
    duration: game.duration,
    xpAwarded: {
      winner: xpWinner,
      loser: xpLoser
    }
  });

  activeGames.delete(roomCode);

  const room = await Room.findOne({ code: roomCode });
  if (room) {
    room.status = 'completed';
    room.winner = { userId: winner.userId, username: winner.username };
    await room.save();
  }
}

function calculateXP(duration, won) {
  const baseXP = won ? 100 : 50;
  const durationBonus = Math.floor(duration / 60000) * 5;
  return baseXP + durationBonus;
}

function calculateDamageDealt(player) {
  return player.history ? player.history.reduce((sum, h) => sum + (h.result?.damage || 0), 0) : 0;
}

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/battle-arena')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
