import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Leaderboard() {
  const navigate = useNavigate();
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('/api/game/leaderboard');
      setRankings(res.data);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  const getRankClass = (index) => {
    switch (index) {
      case 0: return 'text-arena-gold';
      case 1: return 'text-gray-300';
      case 2: return 'text-orange-400';
      default: return 'text-gray-400';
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
          LEADERBOARD
        </h1>
        <div></div>
      </nav>

      <div className="relative z-10 container mx-auto px-4 max-w-4xl mt-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="text-2xl font-gaming text-arena-primary animate-pulse">Loading rankings...</div>
          </div>
        ) : rankings.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-6xl mb-4">🏆</div>
            <p className="text-xl text-gray-400 font-body">No rankings yet. Be the first to compete!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {rankings.slice(0, 10).map((player, index) => (
              <div
                key={player._id}
                className={`glass p-6 rounded-2xl flex items-center gap-6 animate-slide-up ${
                  index < 3 ? 'glow-gold' : ''
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`text-3xl w-12 text-center ${getRankClass(index)}`}>
                  {getRankIcon(index)}
                </div>
                
                <div className="flex-1">
                  <div className="text-xl font-gaming text-white">{player.username}</div>
                  <div className="text-sm text-gray-400 font-body">
                    {player.matchesPlayed} matches played
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-gaming text-arena-gold">{player.totalXP}</div>
                  <div className="text-xs text-gray-400">XP</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-gaming text-arena-green">{player.wins}</div>
                  <div className="text-xs text-gray-400">Wins</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-gaming text-arena-accent">{player.losses}</div>
                  <div className="text-xs text-gray-400">Losses</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-gaming text-arena-primary">{player.rank}</div>
                  <div className="text-xs text-gray-400">Rank</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
