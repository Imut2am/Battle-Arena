import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { useEffect } from 'react';

export default function Home() {
  const { user, logout } = useAuth();
  const { fetchCharacters } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCharacters();
  }, []);

  return (
    <div className="min-h-screen animated-bg relative overflow-hidden">
      <div className="absolute inset-0 bg-hero-pattern opacity-20"></div>
      
      <nav className="relative z-10 flex justify-between items-center p-6">
        <h1 className="text-3xl font-gaming font-bold text-transparent bg-clip-text bg-gradient-to-r from-arena-primary to-arena-secondary">
          BATTLE ARENA
        </h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/profile')}
            className="text-gray-300 hover:text-white transition-colors font-body"
          >
            Profile
          </button>
          <button
            onClick={() => navigate('/leaderboard')}
            className="text-gray-300 hover:text-white transition-colors font-body"
          >
            Leaderboard
          </button>
          <div className="glass px-4 py-2 rounded-lg">
            <span className="text-arena-gold font-gaming">{user?.username}</span>
          </div>
          <button
            onClick={logout}
            className="bg-arena-accent/20 border border-arena-accent text-arena-accent px-4 py-2 rounded-lg hover:bg-arena-accent/30 transition-colors font-body"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="text-center mb-16 animate-float">
          <h2 className="text-7xl font-gaming font-bold text-white mb-4">
            ENTER THE ARENA
          </h2>
          <p className="text-2xl text-arena-cyan font-body">
            Choose your fighter and battle for glory
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/select-character?mode=computer')}
            className="group glass p-8 rounded-2xl hover:scale-105 transition-transform glow"
          >
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-3xl font-gaming text-white mb-2">VS Computer</h3>
            <p className="text-gray-400 font-body">Challenge yourself against the AI with different difficulty levels</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-arena-green/20 text-arena-green rounded-full text-sm font-body">Easy</span>
              <span className="px-3 py-1 bg-arena-gold/20 text-arena-gold rounded-full text-sm font-body">Medium</span>
              <span className="px-3 py-1 bg-arena-accent/20 text-arena-accent rounded-full text-sm font-body">Hard</span>
            </div>
          </button>

          <button
            onClick={() => navigate('/lobby')}
            className="group glass p-8 rounded-2xl hover:scale-105 transition-transform glow-accent"
          >
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-3xl font-gaming text-white mb-2">VS Friend</h3>
            <p className="text-gray-400 font-body">Create or join a private room to battle with friends</p>
            <div className="mt-4 flex gap-2">
              <span className="px-3 py-1 bg-arena-primary/20 text-arena-primary rounded-full text-sm font-body">Multiplayer</span>
              <span className="px-3 py-1 bg-arena-secondary/20 text-arena-secondary rounded-full text-sm font-body">Real-time</span>
            </div>
          </button>
        </div>

        <div className="mt-20 text-center">
          <h3 className="text-2xl font-gaming text-white mb-6">YOUR STATS</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            <div className="glass p-4 rounded-xl">
              <div className="text-3xl font-gaming text-arena-primary">{user?.stats?.matchesPlayed || 0}</div>
              <div className="text-gray-400 text-sm font-body">Matches</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-3xl font-gaming text-arena-green">{user?.stats?.wins || 0}</div>
              <div className="text-gray-400 text-sm font-body">Wins</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-3xl font-gaming text-arena-accent">{user?.stats?.losses || 0}</div>
              <div className="text-gray-400 text-sm font-body">Losses</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-3xl font-gaming text-arena-gold">{user?.stats?.xp || 0}</div>
              <div className="text-gray-400 text-sm font-body">XP</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-20 left-10 w-32 h-32 bg-arena-primary/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '0.5s' }}></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-arena-secondary/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      <div className="absolute top-1/2 right-20 w-24 h-24 bg-arena-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }}></div>
    </div>
  );
}
