import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';

export default function StudentResults() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const { data } = await API.get('/student/results');
      if (data.success) setSubmissions(data.submissions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (id) => {
    setDetailLoading(true);
    try {
      const { data } = await API.get(`/student/results/${id}`);
      if (data.success) setSelectedResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) return <div className="spinner page"></div>;

  return (
    <div className="page">
      <div className="container slide-up">
        <h1 style={{ marginBottom: '32px' }}>My Results</h1>

        {submissions.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">📊</div>
            <h3>No Results Yet</h3>
            <p>You haven't completed any quizzes yet.</p>
          </div>
        ) : (
          <div className="quiz-grid">
            {submissions.map(sub => (
              <div key={sub._id} className="quiz-card glass-card">
                <div className="quiz-category">{sub.quiz.category}</div>
                <h3 className="quiz-title">{sub.quiz.title}</h3>
                
                <div style={{ display: 'flex', gap: '16px', margin: '20px 0', alignItems: 'center' }}>
                  <div className="result-circle" style={{ width: '80px', height: '80px', margin: 0, border: `4px solid ${sub.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)'}` }}>
                    <span className="percentage" style={{ fontSize: '1.4rem' }}>{sub.percentage}%</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                      {sub.totalScore} / {sub.quiz.totalMarks}
                    </div>
                    <div className={`badge ${sub.passed ? 'badge-success' : 'badge-danger'}`} style={{ marginTop: '4px' }}>
                      {sub.passed ? 'PASSED' : 'FAILED'}
                    </div>
                  </div>
                </div>

                <div className="quiz-meta" style={{ fontSize: '0.75rem' }}>
                  <span>📅 {new Date(sub.submittedAt).toLocaleDateString()}</span>
                  <span>⏱️ {Math.floor(sub.timeTaken / 60)}m {sub.timeTaken % 60}s</span>
                </div>
                <button 
                  className="btn btn-secondary btn-block" 
                  style={{ marginTop: '16px' }}
                  onClick={() => viewDetails(sub._id)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        {selectedResult && (
          <div className="modal-overlay" onClick={() => setSelectedResult(null)}>
            <div className="modal-content glass-card" style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>{selectedResult.result.quiz.title}</h2>
                <button onClick={() => setSelectedResult(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
              </div>

              {!selectedResult.showAnswers && (
                <div className="alert alert-warning" style={{ background: 'rgba(245,158,11,0.1)', color: 'var(--accent-amber)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  ⚠️ Correct answers and explanations will be revealed after the quiz end time has passed.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {selectedResult.result.answers.map((ans, i) => (
                  <div key={i} className="question-card glass-card" style={{ padding: '24px', margin: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="q-number">Question {i + 1}</div>
                      <div className={`badge ${ans.isCorrect ? 'badge-success' : 'badge-danger'}`}>
                        {ans.marksAwarded} / {ans.marks} Marks
                      </div>
                    </div>
                    <div className="q-text" style={{ fontSize: '1rem', marginBottom: '16px' }}>{ans.questionText}</div>
                    
                    <div className="options-list">
                      {ans.options.map((opt, optIdx) => {
                        const isSelected = ans.selectedOptions.includes(optIdx);
                        let optClass = "option-item";
                        
                        if (selectedResult.showAnswers) {
                          const isCorrectOpt = ans.correctOptions?.includes(optIdx);
                          if (isSelected && isCorrectOpt) optClass += " correct";
                          else if (isSelected && !isCorrectOpt) optClass += " incorrect";
                          else if (!isSelected && isCorrectOpt) optClass += " correct";
                        } else {
                          if (isSelected) optClass += " selected";
                        }

                        return (
                          <div key={optIdx} className={optClass} style={{ padding: '10px 14px', cursor: 'default' }}>
                            <div className="option-radio"></div>
                            <div className="option-text">{opt.text}</div>
                          </div>
                        );
                      })}
                    </div>

                    {selectedResult.showAnswers && ans.explanation && (
                      <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(6,182,212,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(6,182,212,0.2)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '4px' }}>Explanation</div>
                        <div style={{ fontSize: '0.9rem' }}>{ans.explanation}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
