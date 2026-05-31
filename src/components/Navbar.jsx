import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  if (!user) {
    return (
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="nav-brand">
            <span className="logo-icon">🎓</span>
            QuizMaster
          </Link>
          <div className="nav-links">
            <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        </div>
      </nav>
    );
  }

  if (user.role === 'admin') {
    return (
      <nav className="navbar">
        <div className="container">
          <Link to="/admin" className="nav-brand">
            <span className="logo-icon">🎓</span>
            QuizMaster <span style={{ fontSize: '0.7rem', color: 'var(--accent-amber)', fontWeight: 500 }}>Admin</span>
          </Link>
          <div className="nav-links">
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>Dashboard</Link>
            <Link to="/admin/quiz/create" className={`nav-link ${isActive('/admin/quiz/create') ? 'active' : ''}`}>Create Quiz</Link>
            <Link to="/admin/results" className={`nav-link ${isActive('/admin/results') ? 'active' : ''}`}>Results</Link>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/dashboard" className="nav-brand">
          <span className="logo-icon">🎓</span>
          QuizMaster
        </Link>
        <div className="nav-links">
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/results" className={`nav-link ${isActive('/results') ? 'active' : ''}`}>Results</Link>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>
  );
}
