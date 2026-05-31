import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const { data } = await API.get('/admin/quizzes');
      if (data.success) setQuizzes(data.quizzes);
    } catch (err) {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      const { data } = await API.put(`/admin/quizzes/${id}`, { isActive: !currentStatus });
      if (data.success) {
        setQuizzes(quizzes.map(q => q._id === id ? { ...q, isActive: !currentStatus } : q));
        toast.success(`Quiz ${!currentStatus ? 'activated' : 'deactivated'}`);
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const deleteQuiz = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quiz? This will also delete all submissions.')) return;
    try {
      await API.delete(`/admin/quizzes/${id}`);
      setQuizzes(quizzes.filter(q => q._id !== id));
      toast.success('Quiz deleted');
    } catch (err) {
      toast.error('Failed to delete quiz');
    }
  };

  if (loading) return <div className="spinner page"></div>;

  const totalSubmissions = quizzes.reduce((sum, q) => sum + (q.submissionCount || 0), 0);
  const activeQuizzes = quizzes.filter(q => q.isActive).length;

  return (
    <div className="page">
      <Toaster position="top-right" theme="dark" />
      <div className="container slide-up">
        
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <Link to="/admin/quiz/create" className="btn btn-primary">
            <span>➕</span> Create New Quiz
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{quizzes.length}</div>
            <div className="stat-label">Total Quizzes</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ backgroundImage: 'var(--gradient-success)' }}>{activeQuizzes}</div>
            <div className="stat-label">Active Quizzes</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ backgroundImage: 'var(--gradient-danger)' }}>{totalSubmissions}</div>
            <div className="stat-label">Total Submissions</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>All Quizzes</h2>
          
          {quizzes.length === 0 ? (
             <div className="empty-state">
               <div className="empty-icon">📝</div>
               <h3>No Quizzes Created</h3>
               <p>Create your first quiz to get started.</p>
             </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Duration</th>
                    <th>Time Window</th>
                    <th>Submissions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map(quiz => {
                    const now = new Date();
                    const start = new Date(quiz.startTime);
                    const end = new Date(quiz.endTime);
                    let timeStatus = 'Upcoming';
                    if (now > end) timeStatus = 'Ended';
                    else if (now >= start && now <= end) timeStatus = 'Ongoing';

                    return (
                      <tr key={quiz._id}>
                        <td><strong>{quiz.title}</strong></td>
                        <td>{quiz.category}</td>
                        <td>
                          <button 
                            onClick={() => toggleActive(quiz._id, quiz.isActive)}
                            className={`badge ${quiz.isActive ? 'badge-success' : 'badge-danger'}`}
                            style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                          >
                            {quiz.isActive ? 'Active' : 'Draft'}
                          </button>
                        </td>
                        <td>{quiz.duration}m</td>
                        <td>
                          <div style={{ fontSize: '0.8rem' }}>
                            <span className={`badge ${timeStatus === 'Ongoing' ? 'badge-success' : timeStatus === 'Ended' ? 'badge-danger' : 'badge-warning'}`} style={{ marginBottom: '4px' }}>
                              {timeStatus}
                            </span><br/>
                            {start.toLocaleDateString()} {start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </td>
                        <td>{quiz.submissionCount || 0}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {/* <Link to={`/admin/quiz/${quiz._id}/edit`} className="btn btn-secondary btn-sm">Edit</Link> */}
                            <button onClick={() => deleteQuiz(quiz._id)} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244,63,94,0.3)' }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
