import { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [characters, setCharacters] = useState([]);
  const [currentGame, setCurrentGame] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [roomCode, setRoomCode] = useState(null);
  const [opponent, setOpponent] = useState(null);
  const [gameMode, setGameMode] = useState(null);
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [battleLog, setBattleLog] = useState([]);
  const [animationState, setAnimationState] = useState(null);

  useEffect(() => {
    if (user) {
      connectSocket();
    }
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const connectSocket = () => {
    if (socketRef.current?.connected) return;

    const token = localStorage.getItem('token');
    socketRef.current = io('http://localhost:5000', {
      auth: { token }
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
    });

    socketRef.current.on('roomCreated', ({ roomCode }) => {
      setRoomCode(roomCode);
      setLoading(false);
    });

    socketRef.current.on('playerJoined', ({ opponent }) => {
      setOpponent(opponent);
    });

    socketRef.current.on('characterSelected', ({ character, role }) => {
      setCurrentGame(prev => {
        if (prev) {
          const newGame = { ...prev };
          if (role === 'host') {
            newGame.player1.character = character;
          } else {
            newGame.player2.character = character;
          }
          return newGame;
        }
        return prev;
      });
    });

    socketRef.current.on('gameStart', ({ players }) => {
      setGameState({
        players: players.map(p => ({
          ...p,
          currentHp: p.character.stats.maxHp,
          maxHp: p.character.stats.maxHp,
          currentEnergy: 100,
          maxEnergy: 100,
          shieldActive: false
        })),
        currentTurn: 'host',
        turnCount: 0
      });
      setBattleLog([]);
    });

    socketRef.current.on('actionResult', ({ action, player, opponent, result, turnCount, currentTurn }) => {
      setAnimationState({ type: action, player: player.username });
      setTimeout(() => setAnimationState(null), 500);

      setBattleLog(prev => [...prev, {
        player: player.username,
        action,
        result: result.message,
        timestamp: Date.now()
      }]);

      setGameState(prev => ({
        ...prev,
        players: prev.players.map(p => 
          p.username === player.username ? player : p
        ).map(p =>
          p.username === opponent.username ? opponent : p
        ),
        currentTurn,
        turnCount
      }));
    });

    socketRef.current.on('gameEnd', (data) => {
      setGameState(prev => ({
        ...prev,
        winner: data.winner,
        loser: data.loser,
        gameOver: true
      }));
    });

    socketRef.current.on('opponentLeft', () => {
      setError('Opponent has left the game');
      setTimeout(() => {
        setRoomCode(null);
        setGameState(null);
        setOpponent(null);
      }, 3000);
    });

    socketRef.current.on('error', ({ message }) => {
      setError(message);
    });
  };

  const fetchCharacters = async () => {
    try {
      const res = await fetch('/api/game/characters');
      const data = await res.json();
      setCharacters(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch characters:', err);
      return [];
    }
  };

  const createRoom = () => {
    setLoading(true);
    socketRef.current?.emit('createRoom');
  };

  const joinRoom = (code) => {
    setLoading(true);
    setRoomCode(code);
    socketRef.current?.emit('joinRoom', { roomCode: code });
  };

  const selectCharacter = (characterName) => {
    socketRef.current?.emit('selectCharacter', { roomCode, characterName });
  };

  const performAction = (action) => {
    socketRef.current?.emit('action', { roomCode, action });
  };

  const startComputerGame = (selectedCharacter, diff) => {
    setGameMode('vsComputer');
    setDifficulty(diff);
    const character = characters.find(c => c.name === selectedCharacter);
    if (!character) return;

    const aiCharacter = getRandomAICharacter();
    
    setGameState({
      players: [
        {
          username: user.username,
          character,
          currentHp: character.stats.maxHp,
          maxHp: character.stats.maxHp,
          currentEnergy: 100,
          maxEnergy: 100,
          shieldActive: false
        },
        {
          username: 'AI Bot',
          character: aiCharacter,
          currentHp: aiCharacter.stats.maxHp,
          maxHp: aiCharacter.stats.maxHp,
          currentEnergy: 100,
          maxEnergy: 100,
          shieldActive: false
        }
      ],
      currentTurn: user.username,
      turnCount: 0,
      gameOver: false
    });
    setBattleLog([]);
  };

  const getRandomAICharacter = () => {
    return characters[Math.floor(Math.random() * characters.length)];
  };

  const processComputerAction = () => {
    if (!gameState || gameState.gameOver) return;

    const player = gameState.players[1];
    const opponent = gameState.players[0];
    const action = getAIAction(player, opponent);

    setTimeout(() => {
      applyAction(action, player, opponent, 1, 0);
    }, 1000);
  };

  const getAIAction = (player, opponent) => {
    const hpPercent = player.currentHp / player.maxHp;
    const energyPercent = player.currentEnergy / player.maxEnergy;
    const random = Math.random();

    const difficultySettings = {
      easy: { healThreshold: 0.4, ultThreshold: 0.8 },
      medium: { healThreshold: 0.3, ultThreshold: 0.9 },
      hard: { healThreshold: 0.2, ultThreshold: 1 }
    };

    const settings = difficultySettings[difficulty] || difficultySettings.medium;

    if (hpPercent < settings.healThreshold && energyPercent >= 0.2) {
      return 'heal';
    }

    if (energyPercent >= 1 && random < 0.3 && opponent.currentHp < opponent.maxHp * 0.5) {
      return 'ultimate';
    }

    if (energyPercent >= 0.3 && random < 0.4) {
      return 'heavyAttack';
    }

    if (energyPercent >= 0.15 && random < 0.3) {
      return 'shield';
    }

    return 'normalAttack';
  };

  const applyAction = (action, player, opponent, playerIndex, opponentIndex) => {
    let result = { message: '', damage: 0, healing: 0 };

    switch (action) {
      case 'normalAttack': {
        const damage = calculateDamage(
          player.character.abilities.normalAttack.damage,
          player.character.stats,
          opponent
        );
        opponent.currentHp = Math.max(0, opponent.currentHp - damage);
        player.currentEnergy = Math.min(100, player.currentEnergy + 10);
        result.message = `${player.character.abilities.normalAttack.name} deals ${damage} damage!`;
        result.damage = damage;
        break;
      }
      case 'heavyAttack': {
        if (player.currentEnergy < player.character.abilities.heavyAttack.energyCost) {
          result.message = 'Not enough energy!';
          break;
        }
        player.currentEnergy -= player.character.abilities.heavyAttack.energyCost;
        const damage = calculateDamage(
          player.character.abilities.heavyAttack.damage,
          player.character.stats,
          opponent
        );
        opponent.currentHp = Math.max(0, opponent.currentHp - damage);
        result.message = `${player.character.abilities.heavyAttack.name} deals ${damage} damage!`;
        result.damage = damage;
        break;
      }
      case 'heal': {
        if (player.currentEnergy < player.character.abilities.heal.energyCost) {
          result.message = 'Not enough energy!';
          break;
        }
        player.currentEnergy -= player.character.abilities.heal.energyCost;
        const healing = player.character.abilities.heal.healing;
        player.currentHp = Math.min(player.maxHp, player.currentHp + healing);
        result.message = `${player.character.abilities.heal.name} heals ${healing} HP!`;
        result.healing = healing;
        break;
      }
      case 'shield': {
        if (player.currentEnergy < player.character.abilities.shield.energyCost) {
          result.message = 'Not enough energy!';
          break;
        }
        player.currentEnergy -= player.character.abilities.shield.energyCost;
        player.shieldActive = true;
        result.message = `${player.character.abilities.shield.name} activated!`;
        break;
      }
      case 'ultimate': {
        if (player.currentEnergy < player.character.abilities.ultimate.energyCost) {
          result.message = 'Not enough energy!';
          break;
        }
        player.currentEnergy -= player.character.abilities.ultimate.energyCost;
        const damage = calculateDamage(
          player.character.abilities.ultimate.damage,
          player.character.stats,
          opponent
        );
        opponent.currentHp = Math.max(0, opponent.currentHp - damage);
        result.message = `${player.character.abilities.ultimate.name} deals ${damage} damage!`;
        result.damage = damage;
        break;
      }
    }

    setBattleLog(prev => [...prev, {
      player: player.username,
      action,
      result: result.message,
      timestamp: Date.now()
    }]);

    setAnimationState({ type: action, player: player.username });
    setTimeout(() => setAnimationState(null), 500);

    setGameState(prev => {
      const newState = { ...prev };
      newState.players = [...prev.players];
      newState.players[playerIndex] = { ...player };
      newState.players[opponentIndex] = { ...opponent };
      newState.turnCount = prev.turnCount + 1;
      newState.currentTurn = opponent.username;

      if (opponent.currentHp <= 0) {
        newState.gameOver = true;
        newState.winner = player;
        newState.loser = opponent;
      }

      return newState;
    });

    return result;
  };

  const calculateDamage = (baseDamage, attackerStats, defender) => {
    let damage = baseDamage;
    const attackMultiplier = 0.8 + (attackerStats.attack / 100) * 0.4;
    damage *= attackMultiplier;

    if (defender.shieldActive) {
      const defenseMultiplier = 1 - (attackerStats.defense / 100) * 0.6;
      damage *= defenseMultiplier;
    } else {
      const defenseMultiplier = 1 - (attackerStats.defense / 100) * 0.3;
      damage *= defenseMultiplier;
    }

    const variance = 0.9 + Math.random() * 0.2;
    damage *= variance;

    return Math.round(damage);
  };

  const playerAction = (action) => {
    if (!gameState || gameState.gameOver) return;

    const playerIndex = 0;
    const opponentIndex = 1;
    const player = { ...gameState.players[playerIndex] };
    const opponent = { ...gameState.players[opponentIndex] };

    const result = applyAction(action, player, opponent, playerIndex, opponentIndex);

    if (result.message !== 'Not enough energy!' && gameMode === 'vsComputer' && !gameState.gameOver) {
      setTimeout(() => {
        const aiPlayer = { ...gameState.players[1] };
        const aiOpponent = { ...gameState.players[0] };
        const aiAct = getAIAction(aiPlayer, aiOpponent);
        const aiResult = applyAction(aiAct, aiPlayer, aiOpponent, 1, 0);
      }, 1000);
    }
  };

  const resetGame = () => {
    setGameState(null);
    setRoomCode(null);
    setOpponent(null);
    setBattleLog([]);
    setGameMode(null);
  };

  return (
    <GameContext.Provider value={{
      characters,
      gameState,
      roomCode,
      opponent,
      gameMode,
      difficulty,
      loading,
      error,
      battleLog,
      animationState,
      fetchCharacters,
      createRoom,
      joinRoom,
      selectCharacter,
      startComputerGame,
      playerAction,
      processComputerAction,
      resetGame,
      setError
    }}>
      {children}
    </GameContext.Provider>
  );
};
