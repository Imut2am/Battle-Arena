import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';

export default function BattleArena() {
  const { user } = useAuth();
  const { gameState, gameMode, playerAction, resetGame, battleLog, animationState } = useGame();
  const navigate = useNavigate();
  const [selectedAction, setSelectedAction] = useState(null);
  const [showEndScreen, setShowEndScreen] = useState(false);

  useEffect(() => {
    if (!gameState) {
      navigate('/');
    }
  }, []);

  useEffect(() => {
    if (gameState?.gameOver) {
      setTimeout(() => setShowEndScreen(true), 1500);
    }
  }, [gameState?.gameOver]);

  const handleAction = (action) => {
    if (gameState?.currentTurn !== user?.username && gameMode === 'vsFriend') return;
    setSelectedAction(action);
    playerAction(action);
  };

  const canUseAbility = (ability) => {
    const player = gameState?.players[0];
    if (!player) return false;
    return player.currentEnergy >= ability.energyCost;
  };

  const handlePlayAgain = () => {
    resetGame();
    navigate('/select-character?mode=computer');
  };

  const handleBackToMenu = () => {
    resetGame();
    navigate('/');
  };

  const player = gameState?.players[0];
  const opponent = gameState?.players[1];
  const isPlayerTurn = gameState?.currentTurn === user?.username || gameMode === 'vsComputer';

  if (!gameState) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="text-2xl font-gaming text-arena-primary animate-pulse">Loading...</div>
      </div>
    );
  }

  if (showEndScreen) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass p-12 rounded-2xl text-center max-w-lg animate-slide-up">
          <div className="text-8xl mb-6">
            {gameState.winner?.username === user?.username ? '🏆' : '💀'}
          </div>
          <h2 className="text-4xl font-gaming text-white mb-4">
            {gameState.winner?.username === user?.username ? 'VICTORY!' : 'DEFEAT'}
          </h2>
          <p className="text-gray-400 font-body mb-8">
            {gameState.winner?.username === user?.username 
              ? 'You have defeated your opponent!' 
              : 'You have been defeated...'}
          </p>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="glass p-4 rounded-xl">
              <div className="text-sm text-gray-400">Your HP</div>
              <div className="text-2xl font-gaming text-arena-green">{gameState.players[0].currentHp}</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-sm text-gray-400">Enemy HP</div>
              <div className="text-2xl font-gaming text-arena-accent">{gameState.players[1].currentHp}</div>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handlePlayAgain}
              className="bg-gradient-to-r from-arena-primary to-arena-secondary text-white font-gaming px-6 py-3 rounded-lg hover:scale-105 transition-transform"
            >
              Play Again
            </button>
            <button
              onClick={handleBackToMenu}
              className="glass text-white font-gaming px-6 py-3 rounded-lg hover:bg-arena-surface transition-colors"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg p-4">
      <div className="absolute inset-0 bg-hero-pattern opacity-10"></div>
      
      <div className="relative z-10 container mx-auto max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <div className="text-lg font-gaming text-gray-400">
            Turn: {gameState.turnCount}
          </div>
          <div className={`px-4 py-2 rounded-lg font-gaming ${
            isPlayerTurn ? 'bg-arena-green/20 text-arena-green' : 'bg-arena-accent/20 text-arena-accent'
          }`}>
            {isPlayerTurn ? 'YOUR TURN' : 'ENEMY TURN'}
          </div>
          <button
            onClick={handleBackToMenu}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Exit
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <PlayerCard
                player={player}
                isPlayer
                animationState={animationState}
              />
              <PlayerCard
                player={opponent}
                animationState={animationState}
              />
            </div>

            <div className="glass rounded-2xl p-6">
              <h3 className="text-xl font-gaming text-white mb-4">ACTIONS</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <ActionButton
                  name="Normal Attack"
                  ability={player?.character?.abilities?.normalAttack}
                  onClick={() => handleAction('normalAttack')}
                  disabled={!isPlayerTurn || gameState.gameOver}
                  icon="⚔️"
                  type="attack"
                />
                <ActionButton
                  name="Heavy Attack"
                  ability={player?.character?.abilities?.heavyAttack}
                  onClick={() => handleAction('heavyAttack')}
                  disabled={!isPlayerTurn || !canUseAbility(player?.character?.abilities?.heavyAttack) || gameState.gameOver}
                  icon="💥"
                  type="attack"
                />
                <ActionButton
                  name="Heal"
                  ability={player?.character?.abilities?.heal}
                  onClick={() => handleAction('heal')}
                  disabled={!isPlayerTurn || !canUseAbility(player?.character?.abilities?.heal) || gameState.gameOver}
                  icon="💚"
                  type="heal"
                />
                <ActionButton
                  name="Shield"
                  ability={player?.character?.abilities?.shield}
                  onClick={() => handleAction('shield')}
                  disabled={!isPlayerTurn || !canUseAbility(player?.character?.abilities?.shield) || player?.shieldActive || gameState.gameOver}
                  icon="🛡️"
                  type="defense"
                />
                <ActionButton
                  name="Ultimate"
                  ability={player?.character?.abilities?.ultimate}
                  onClick={() => handleAction('ultimate')}
                  disabled={!isPlayerTurn || !canUseAbility(player?.character?.abilities?.ultimate) || gameState.gameOver}
                  icon="⚡"
                  type="ultimate"
                  isUltimate
                />
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-4 h-96 overflow-y-auto">
            <h3 className="text-lg font-gaming text-white mb-4">BATTLE LOG</h3>
            <div className="space-y-2">
              {battleLog.length === 0 ? (
                <p className="text-gray-500 text-sm">Battle starts...</p>
              ) : (
                battleLog.map((log, index) => (
                  <div key={index} className="text-sm p-2 bg-arena-dark/50 rounded animate-slide-up">
                    <span className="text-arena-primary">{log.player}:</span>{' '}
                    <span className="text-gray-300">{log.result}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlayerCard({ player, isPlayer, animationState }) {
  if (!player) return null;

  const hpPercent = (player.currentHp / player.maxHp) * 100;
  const energyPercent = (player.currentEnergy / player.maxEnergy) * 100;
  const isAttacking = animationState?.player === player.username;
  const isTarget = animationState?.type !== 'heal' && animationState?.player !== player.username && animationState !== null;

  return (
    <div className={`glass rounded-2xl p-6 ${isAttacking ? 'animate-attack' : ''} ${isTarget ? 'animate-damage' : ''}`}>
      <div className="text-center mb-4">
        <div
          className="w-24 h-24 mx-auto mb-3 rounded-full flex items-center justify-center text-5xl relative"
          style={{ backgroundColor: `${player.character?.color}20` }}
        >
          {player.character?.name === 'Ninja' && '🥷'}
          {player.character?.name === 'Cyborg' && '🤖'}
          {player.character?.name === 'Mage' && '🧙'}
          {player.character?.name === 'Assassin' && '🗡️'}
          {player.character?.name === 'Samurai' && '⚔️'}
          {player.shieldActive && (
            <div className="absolute inset-0 border-4 border-arena-cyan rounded-full shield-effect"></div>
          )}
        </div>
        <h3 className="text-xl font-gaming text-white">{player.username}</h3>
        <p className="text-sm text-gray-400">{player.character?.name}</p>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-400">HP</span>
            <span className="text-arena-green">{player.currentHp}/{player.maxHp}</span>
          </div>
          <div className="h-3 bg-arena-dark rounded-full overflow-hidden">
            <div
              className="h-full health-bar rounded-full transition-all duration-500"
              style={{ width: `${hpPercent}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-400">Energy</span>
            <span className="text-arena-cyan">{player.currentEnergy}/{player.maxEnergy}</span>
          </div>
          <div className="h-2 bg-arena-dark rounded-full overflow-hidden">
            <div
              className="h-full energy-bar rounded-full transition-all duration-500"
              style={{ width: `${energyPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {player.character && (
        <div className="mt-4 flex flex-wrap gap-1">
          {Object.entries(player.character.abilities).map(([key, ability]) => (
            <div
              key={key}
              className="px-2 py-1 bg-arena-dark/50 rounded text-xs"
              title={ability.description}
            >
              <span className="mr-1">
                {key === 'normalAttack' && '⚔️'}
                {key === 'heavyAttack' && '💥'}
                {key === 'heal' && '💚'}
                {key === 'shield' && '🛡️'}
                {key === 'ultimate' && '⚡'}
              </span>
              {ability.energyCost > 0 && <span className="text-arena-cyan">{ability.energyCost}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ActionButton({ name, ability, onClick, disabled, icon, type, isUltimate }) {
  const colors = {
    attack: 'from-arena-accent to-arena-red',
    heal: 'from-arena-green to-emerald-600',
    defense: 'from-arena-primary to-arena-blue',
    ultimate: 'from-arena-gold to-orange-500'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`p-4 rounded-xl bg-gradient-to-br ${colors[type]} text-white text-center transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed ${
        isUltimate && !disabled ? 'ultimate-ready' : ''
      }`}
    >
      <div className="text-3xl mb-2">{icon}</div>
      <div className="font-gaming text-sm">{name}</div>
      {ability && ability.energyCost > 0 && (
        <div className="text-xs opacity-75 mt-1">{ability.energyCost} Energy</div>
      )}
    </button>
  );
}
