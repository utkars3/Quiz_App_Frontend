import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import Verify from './pages/Verify';
import StudentDashboard from './pages/StudentDashboard';
import QuizInterface from './pages/QuizInterface';
import StudentResults from './pages/StudentResults';
import AdminDashboard from './pages/AdminDashboard';
import CreateQuiz from './pages/CreateQuiz';
import AdminResults from './pages/AdminResults';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public / Guest Routes */}
          <Route path="/" element={<GuestRoute><Landing /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/verify" element={<GuestRoute><Verify /></GuestRoute>} />

          {/* Student Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
          <Route path="/quiz/:id" element={<ProtectedRoute><QuizInterface /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><StudentResults /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/quiz/create" element={<ProtectedRoute adminOnly={true}><CreateQuiz /></ProtectedRoute>} />
          <Route path="/admin/results" element={<ProtectedRoute adminOnly={true}><AdminResults /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
