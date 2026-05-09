import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setLoading(true);
    const result = await register(username, email, password);
    setLoading(false);
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-hero-pattern opacity-30"></div>
      
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-gaming font-bold text-transparent bg-clip-text bg-gradient-to-r from-arena-primary to-arena-secondary mb-2">
            BATTLE ARENA
          </h1>
          <p className="text-arena-cyan font-body text-lg">Join the fight</p>
        </div>

        <div className="glass p-8 rounded-2xl glow">
          <h2 className="text-3xl font-gaming text-white mb-6 text-center">Sign Up</h2>
          
          {error && (
            <div className="bg-arena-accent/20 border border-arena-accent rounded-lg p-3 mb-4 text-arena-accent text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-body text-gray-300 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-arena-dark border border-arena-primary/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-arena-primary transition-colors"
                placeholder="Choose a username"
                minLength={3}
                maxLength={20}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-body text-gray-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-arena-dark border border-arena-primary/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-arena-primary transition-colors"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-body text-gray-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-arena-dark border border-arena-primary/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-arena-primary transition-colors"
                placeholder="Create a password"
                minLength={6}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-body text-gray-300 mb-1">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-arena-dark border border-arena-primary/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-arena-primary transition-colors"
                placeholder="Confirm your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-arena-primary to-arena-secondary text-white font-gaming py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6 font-body">
            Already have an account?{' '}
            <Link to="/login" className="text-arena-primary hover:text-arena-secondary transition-colors">
              Login
            </Link>
          </p>
        </div>

        <div className="absolute -top-20 -left-20 w-40 h-40 bg-arena-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-arena-secondary/20 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
