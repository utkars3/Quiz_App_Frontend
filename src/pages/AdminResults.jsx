import { useState, useEffect } from 'react';
import API from '../utils/api';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const { data } = await API.get('/admin/results');
      if (data.success) setResults(data.submissions);
    } catch (err) {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner page"></div>;

  return (
    <div className="page">
      <Toaster position="top-right" theme="dark" />
      <div className="container slide-up">
        
        <div className="admin-header">
          <h1>All Results</h1>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          {results.length === 0 ? (
             <div className="empty-state">
               <div className="empty-icon">📊</div>
               <h3>No Results Yet</h3>
               <p>Students haven't submitted any quizzes yet.</p>
             </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Quiz</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Time Taken</th>
                    <th>Submitted At</th>
                    <th>Tab Switches</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(res => (
                    <tr key={res._id}>
                      <td>
                        <strong>{res.student?.name}</strong><br/>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{res.student?.email}</span>
                      </td>
                      <td>
                        {res.quiz?.title}<br/>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{res.quiz?.category}</span>
                      </td>
                      <td>
                        <strong>{res.totalScore} / {res.quiz?.totalMarks}</strong><br/>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{res.percentage}%</span>
                      </td>
                      <td>
                        <span className={`badge ${res.passed ? 'badge-success' : 'badge-danger'}`}>
                          {res.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </td>
                      <td>{Math.floor(res.timeTaken / 60)}m {res.timeTaken % 60}s</td>
                      <td>
                        <span style={{ fontSize: '0.85rem' }}>
                          {new Date(res.submittedAt).toLocaleDateString()}<br/>
                          {new Date(res.submittedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${res.tabSwitchCount > 0 ? 'badge-warning' : 'badge-success'}`}>
                          {res.tabSwitchCount} times
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
