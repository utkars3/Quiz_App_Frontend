import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const { data } = await API.get('/student/quizzes');
        if (data.success) setQuizzes(data.quizzes);
      } catch (err) {
        console.error('Failed to fetch quizzes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  if (loading) return <div className="spinner page"></div>;

  const getStatusBadge = (status) => {
    switch(status) {
      case 'submitted':
      case 'auto-submitted':
        return <span className="badge badge-success">Completed</span>;
      case 'in-progress':
        return <span className="badge badge-warning">In Progress</span>;
      default:
        return <span className="badge badge-info">Available</span>;
    }
  };

  return (
    <div className="page">
      <div className="container slide-up">
        <h1 style={{ marginBottom: '8px' }}>Welcome back, {user?.name}! 👋</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Here are the quizzes available for you to take.</p>

        {quizzes.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">📭</div>
            <h3>No Quizzes Available</h3>
            <p>There are currently no active quizzes for you to take.</p>
          </div>
        ) : (
          <div className="quiz-grid">
            {quizzes.map(quiz => (
              <div key={quiz._id} className="quiz-card glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="quiz-category">{quiz.category}</div>
                  {getStatusBadge(quiz.attemptStatus)}
                </div>
                <h3 className="quiz-title">{quiz.title}</h3>
                <p className="quiz-desc">{quiz.description}</p>
                <div className="quiz-meta">
                  <span>⏱️ {quiz.duration} mins</span>
                  <span>🏆 {quiz.totalMarks} marks</span>
                </div>
                <div style={{ marginTop: '20px' }}>
                  {(quiz.attemptStatus === 'not-started' || quiz.attemptStatus === 'in-progress') ? (
                    <button 
                      className="btn btn-primary btn-block"
                      onClick={() => navigate(`/quiz/${quiz._id}`)}
                    >
                      {quiz.attemptStatus === 'in-progress' ? 'Resume Quiz' : 'Start Quiz'}
                    </button>
                  ) : (
                    <button className="btn btn-secondary btn-block" disabled>Completed</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
