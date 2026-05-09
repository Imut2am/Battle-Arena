import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export default function Lobby() {
  const navigate = useNavigate();
  const { roomCode, createRoom, joinRoom, loading, error, characters, fetchCharacters, selectCharacter } = useGame();
  const [joinCode, setJoinCode] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [hostCharacter, setHostCharacter] = useState(null);

  useEffect(() => {
    if (characters.length === 0) {
      fetchCharacters();
    }
  }, []);

  useEffect(() => {
    if (roomCode && selectedCharacter) {
      selectCharacter(selectedCharacter);
    }
  }, [selectedCharacter, roomCode]);

  const handleCreateRoom = () => {
    createRoom();
  };

  const handleJoinRoom = () => {
    if (joinCode.length === 6) {
      joinRoom(joinCode.toUpperCase());
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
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
          MULTIPLAYER LOBBY
        </h1>
        <div></div>
      </nav>

      <div className="relative z-10 container mx-auto px-4 max-w-4xl">
        {!roomCode ? (
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            <div className="glass p-8 rounded-2xl glow">
              <div className="text-6xl mb-4 text-center">🎮</div>
              <h3 className="text-2xl font-gaming text-white text-center mb-4">Create Game</h3>
              <p className="text-gray-400 text-center font-body mb-6">
                Create a private room and invite a friend to battle
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full bg-gradient-to-r from-arena-primary to-arena-secondary text-white font-gaming py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Room'}
              </button>
            </div>

            <div className="glass p-8 rounded-2xl">
              <div className="text-6xl mb-4 text-center">🔗</div>
              <h3 className="text-2xl font-gaming text-white text-center mb-4">Join Game</h3>
              <p className="text-gray-400 text-center font-body mb-6">
                Enter a room code to join a friend's game
              </p>
              <div className="space-y-4">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder="XXXXXX"
                  className="w-full bg-arena-dark border border-arena-primary/30 rounded-lg px-4 py-3 text-white text-center text-2xl font-gaming tracking-widest focus:outline-none focus:border-arena-primary"
                />
                <button
                  onClick={handleJoinRoom}
                  disabled={joinCode.length !== 6 || loading}
                  className="w-full bg-gradient-to-r from-arena-secondary to-arena-accent text-white font-gaming py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? 'Joining...' : 'Join Room'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center animate-slide-up">
            <div className="glass p-8 rounded-2xl max-w-md mx-auto">
              <h3 className="text-2xl font-gaming text-white mb-4">ROOM CODE</h3>
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-4xl font-gaming text-arena-primary tracking-widest">{roomCode}</div>
                <button
                  onClick={copyRoomCode}
                  className="px-4 py-2 bg-arena-primary/20 text-arena-primary rounded-lg hover:bg-arena-primary/30 transition-colors"
                >
                  Copy
                </button>
              </div>
              <p className="text-gray-400 font-body mb-4">Share this code with your friend</p>
              
              {!selectedCharacter ? (
                <div>
                  <h4 className="text-xl font-gaming text-white mb-4">Select Your Character</h4>
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    {characters.map((char) => (
                      <button
                        key={char.name}
                        onClick={() => setSelectedCharacter(char.name)}
                        className="glass p-4 rounded-xl hover:glow transition-all"
                      >
                        <div className="text-4xl mb-2">
                          {char.name === 'Ninja' && '🥷'}
                          {char.name === 'Cyborg' && '🤖'}
                          {char.name === 'Mage' && '🧙'}
                          {char.name === 'Assassin' && '🗡️'}
                          {char.name === 'Samurai' && '⚔️'}
                        </div>
                        <div className="text-sm font-gaming text-white">{char.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="text-lg text-gray-400 mb-2">Selected:</div>
                  <div className="text-2xl font-gaming text-arena-primary">{selectedCharacter}</div>
                  <p className="text-gray-400 text-sm mt-4">Waiting for opponent to join and select their character...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 text-center">
            <div className="inline-block bg-arena-accent/20 border border-arena-accent rounded-lg p-4 text-arena-accent">
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
