import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export default function CharacterSelect() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const { characters, startComputerGame, fetchCharacters } = useGame();
  const navigate = useNavigate();
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [difficulty, setDifficulty] = useState('medium');
  const [showStats, setShowStats] = useState(null);

  useEffect(() => {
    if (characters.length === 0) {
      fetchCharacters();
    }
  }, []);

  const handleStartBattle = () => {
    if (!selectedCharacter) return;
    
    if (mode === 'computer') {
      startComputerGame(selectedCharacter, difficulty);
      navigate('/battle');
    }
  };

  return (
    <div className="min-h-screen animated-bg p-4">
      <div className="absolute inset-0 bg-hero-pattern opacity-20"></div>
      
      <nav className="relative z-10 flex justify-between items-center p-6">
        <button
          onClick={() => navigate('/')}
          className="text-gray-300 hover:text-white transition-colors font-body"
        >
          ← Back to Home
        </button>
        <h1 className="text-2xl font-gaming text-transparent bg-clip-text bg-gradient-to-r from-arena-primary to-arena-secondary">
          SELECT YOUR FIGHTER
        </h1>
        <div></div>
      </nav>

      <div className="relative z-10 container mx-auto px-4">
        {mode === 'computer' && (
          <div className="mb-8 flex justify-center gap-4">
            <button
              onClick={() => setDifficulty('easy')}
              className={`px-6 py-3 rounded-lg font-gaming transition-all ${
                difficulty === 'easy'
                  ? 'bg-arena-green text-white glow-gold'
                  : 'glass text-gray-300 hover:bg-arena-green/20'
              }`}
            >
              Easy
            </button>
            <button
              onClick={() => setDifficulty('medium')}
              className={`px-6 py-3 rounded-lg font-gaming transition-all ${
                difficulty === 'medium'
                  ? 'bg-arena-gold text-white glow-gold'
                  : 'glass text-gray-300 hover:bg-arena-gold/20'
              }`}
            >
              Medium
            </button>
            <button
              onClick={() => setDifficulty('hard')}
              className={`px-6 py-3 rounded-lg font-gaming transition-all ${
                difficulty === 'hard'
                  ? 'bg-arena-accent text-white glow-accent'
                  : 'glass text-gray-300 hover:bg-arena-accent/20'
              }`}
            >
              Hard
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          {characters.map((character) => (
            <div
              key={character.name}
              className={`glass rounded-2xl p-6 cursor-pointer transition-all hover:scale-105 ${
                selectedCharacter === character.name
                  ? 'ring-4 ring-arena-primary glow animate-pulse-glow'
                  : 'hover:glow'
              }`}
              style={{ borderColor: selectedCharacter === character.name ? character.color : 'transparent' }}
              onClick={() => setSelectedCharacter(character.name)}
              onMouseEnter={() => setShowStats(character.name)}
              onMouseLeave={() => setShowStats(null)}
            >
              <div
                className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center text-4xl"
                style={{ backgroundColor: `${character.color}20` }}
              >
                {character.name === 'Ninja' && '🥷'}
                {character.name === 'Cyborg' && '🤖'}
                {character.name === 'Mage' && '🧙'}
                {character.name === 'Assassin' && '🗡️'}
                {character.name === 'Samurai' && '⚔️'}
              </div>
              <h3 className="text-xl font-gaming text-white text-center mb-2">{character.name}</h3>
              <p className="text-xs text-gray-400 text-center font-body">{character.class}</p>
              
              {showStats === character.name && (
                <div className="mt-4 space-y-2 animate-slide-down">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">HP</span>
                    <span className="text-arena-green">{character.stats.maxHp}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Attack</span>
                    <span className="text-arena-accent">{character.stats.attack}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Defense</span>
                    <span className="text-arena-primary">{character.stats.defense}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Speed</span>
                    <span className="text-arena-cyan">{character.stats.speed}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          {selectedCharacter ? (
            <div className="animate-slide-up">
              <p className="text-xl text-gray-300 mb-4 font-body">
                Selected: <span className="text-arena-primary font-gaming">{selectedCharacter}</span>
              </p>
              <button
                onClick={handleStartBattle}
                className="bg-gradient-to-r from-arena-primary to-arena-secondary text-white font-gaming text-xl px-12 py-4 rounded-xl hover:scale-105 transition-transform glow"
              >
                START BATTLE
              </button>
            </div>
          ) : (
            <p className="text-xl text-gray-400 font-body">Choose your fighter to begin</p>
          )}
        </div>
      </div>
    </div>
  );
}
