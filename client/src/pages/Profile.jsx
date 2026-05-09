import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [matchHistory, setMatchHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'warrior');

  const avatars = ['warrior', 'mage', 'ninja', 'cyborg', 'assassin', 'samurai'];

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [historyRes, statsRes] = await Promise.all([
        axios.get('/api/game/history'),
        axios.get('/api/game/stats')
      ]);
      setMatchHistory(historyRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Failed to fetch profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async () => {
    await updateProfile({ avatar: selectedAvatar });
  };

  const winRate = stats?.matchesPlayed > 0
    ? Math.round((stats.wins / stats.matchesPlayed) * 100)
    : 0;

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
          PROFILE
        </h1>
        <div></div>
      </nav>

      <div className="relative z-10 container mx-auto px-4 max-w-4xl mt-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="text-2xl font-gaming text-arena-primary animate-pulse">Loading...</div>
          </div>
        ) : (
          <>
            <div className="glass rounded-2xl p-8 mb-8 animate-slide-up">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-arena-primary/20 flex items-center justify-center text-6xl glow">
                    {selectedAvatar === 'warrior' && '⚔️'}
                    {selectedAvatar === 'mage' && '🧙'}
                    {selectedAvatar === 'ninja' && '🥷'}
                    {selectedAvatar === 'cyborg' && '🤖'}
                    {selectedAvatar === 'assassin' && '🗡️'}
                    {selectedAvatar === 'samurai' && '⚔️'}
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-gaming text-white mb-2">{user?.username}</h2>
                  <p className="text-gray-400 font-body">{user?.email}</p>
                  <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                    {user?.favoriteCharacter && (
                      <span className="px-3 py-1 bg-arena-primary/20 text-arena-primary rounded-full text-sm font-body">
                        Favorite: {user.favoriteCharacter}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-gaming text-arena-gold">{user?.stats?.rank || 0}</div>
                    <div className="text-xs text-gray-400">Rank</div>
                  </div>
                  <div>
                    <div className="text-2xl font-gaming text-arena-green">{user?.stats?.xp || 0}</div>
                    <div className="text-xs text-gray-400">XP</div>
                  </div>
                  <div>
                    <div className="text-2xl font-gaming text-arena-primary">{winRate}%</div>
                    <div className="text-xs text-gray-400">Win Rate</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="glass rounded-2xl p-6 animate-slide-up">
                <h3 className="text-xl font-gaming text-white mb-4">YOUR STATS</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-body">Matches Played</span>
                    <span className="text-2xl font-gaming text-white">{stats?.matchesPlayed || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-body">Victories</span>
                    <span className="text-2xl font-gaming text-arena-green">{stats?.wins || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-body">Defeats</span>
                    <span className="text-2xl font-gaming text-arena-accent">{stats?.losses || 0}</span>
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-6 animate-slide-up">
                <h3 className="text-xl font-gaming text-white mb-4">CHOOSE AVATAR</h3>
                <div className="grid grid-cols-3 gap-4">
                  {avatars.map((avatar) => (
                    <button
                      key={avatar}
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`p-4 rounded-xl transition-all ${
                        selectedAvatar === avatar
                          ? 'bg-arena-primary/30 ring-2 ring-arena-primary glow'
                          : 'bg-arena-dark hover:bg-arena-surface'
                      }`}
                    >
                      <div className="text-3xl mb-1">
                        {avatar === 'warrior' && '⚔️'}
                        {avatar === 'mage' && '🧙'}
                        {avatar === 'ninja' && '🥷'}
                        {avatar === 'cyborg' && '🤖'}
                        {avatar === 'assassin' && '🗡️'}
                        {avatar === 'samurai' && '⚔️'}
                      </div>
                      <div className="text-xs font-body text-gray-400 capitalize">{avatar}</div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleAvatarChange}
                  className="mt-4 w-full bg-arena-primary text-white font-gaming py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Save Avatar
                </button>
              </div>
            </div>

            <div className="glass rounded-2xl p-6 animate-slide-up">
              <h3 className="text-xl font-gaming text-white mb-4">MATCH HISTORY</h3>
              {matchHistory.length === 0 ? (
                <p className="text-gray-400 text-center py-8 font-body">No matches played yet</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {matchHistory.slice(0, 20).map((match) => {
                    const playerData = match.players.find(p => p.username === user?.username);
                    const isWinner = match.winner?.username === user?.username;
                    
                    return (
                      <div
                        key={match._id}
                        className="flex items-center justify-between p-4 bg-arena-dark/50 rounded-xl"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl">{isWinner ? '🏆' : '💀'}</div>
                          <div>
                            <div className="font-gaming text-white">{playerData?.character}</div>
                            <div className="text-sm text-gray-400 font-body">
                              vs {match.players.find(p => p.username !== user?.username)?.username}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-gaming ${isWinner ? 'text-arena-green' : 'text-arena-accent'}`}>
                            {isWinner ? 'VICTORY' : 'DEFEAT'}
                          </div>
                          <div className="text-xs text-gray-400 font-body">
                            {new Date(match.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
