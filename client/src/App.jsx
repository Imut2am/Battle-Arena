import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import CharacterSelect from './pages/CharacterSelect';
import BattleArena from './pages/BattleArena';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Lobby from './pages/Lobby';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center animated-bg">
        <div className="animate-pulse-glow p-8 rounded-2xl glass">
          <div className="text-2xl font-gaming text-arena-primary">Loading...</div>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/select-character" element={<PrivateRoute><CharacterSelect /></PrivateRoute>} />
        <Route path="/battle" element={<PrivateRoute><BattleArena /></PrivateRoute>} />
        <Route path="/lobby" element={<PrivateRoute><Lobby /></PrivateRoute>} />
        <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
