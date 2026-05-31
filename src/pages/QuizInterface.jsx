import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast, { Toaster } from 'react-hot-toast';

export default function QuizInterface() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [submissionId, setSubmissionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  // Initialize quiz
  useEffect(() => {
    const startQuiz = async () => {
      try {
        const { data } = await API.post(`/student/quizzes/${id}/start`);
        if (data.success) {
          setQuiz(data.quiz);
          setSubmissionId(data.submission._id);
          setTimeRemaining(data.timeRemaining);
          
          // Restore previous answers if resuming
          const restored = {};
          if (data.submission.answers) {
            data.submission.answers.forEach(a => {
              restored[a.questionId] = a.selectedOptions;
            });
          }
          setAnswers(restored);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to start quiz');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    startQuiz();
  }, [id, navigate]);

  // Anti-cheat: Tab switch detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !loading && quiz) {
        setTabSwitchCount(prev => {
          const newCount = prev + 1;
          toast.error(`Warning: Do not switch tabs! (${newCount})`, { duration: 4000 });
          return newCount;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [loading, quiz]);

  // Timer
  useEffect(() => {
    if (!quiz || timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, timeRemaining]); // Added timeRemaining to dependencies

  const submitFinal = useCallback(async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);
    
    // Format answers for API
    const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptions]) => ({
      questionId,
      selectedOptions
    }));

    try {
      const { data } = await API.post(`/student/quizzes/${id}/submit`, {
        answers: formattedAnswers,
        tabSwitchCount
      });
      if (data.success) {
        toast.success(isAuto ? 'Time up! Quiz auto-submitted.' : 'Quiz submitted successfully!');
        setTimeout(() => navigate('/results'), 2000);
      }
    } catch (err) {
      toast.error('Failed to submit quiz.');
      setSubmitting(false);
    }
  }, [answers, id, navigate, submitting, tabSwitchCount]);

  const handleAutoSubmit = useCallback(() => {
    submitFinal(true);
  }, [submitFinal]);

  const handleOptionToggle = (questionId, optionIndex, type) => {
    setAnswers(prev => {
      const current = prev[questionId] || [];
      if (type === 'mcq') {
        return { ...prev, [questionId]: [optionIndex] };
      } else {
        // Multi-select
        const newSelection = current.includes(optionIndex)
          ? current.filter(i => i !== optionIndex)
          : [...current, optionIndex];
        return { ...prev, [questionId]: newSelection };
      }
    });
  };

  if (loading) return <div className="spinner page"></div>;
  if (!quiz) return null;

  const question = quiz.questions[currentQ];
  const selectedOpts = answers[question._id] || [];
  
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const timeClass = timeRemaining < 60 ? 'timer danger' : timeRemaining < 300 ? 'timer warning' : 'timer';
  const progressPercent = ((currentQ + 1) / quiz.questions.length) * 100;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: '20px' }}>
      <Toaster position="top-center" theme="dark" />
      <div className="container">
        <div className="quiz-container slide-up">
          
          <div className="quiz-header">
            <div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{quiz.title}</h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Question {currentQ + 1} of {quiz.questions.length} • {quiz.totalMarks} Total Marks
              </div>
            </div>
            <div className={timeClass} style={{ fontSize: '1.4rem' }}>
              ⏱️ {formatTime(timeRemaining)}
            </div>
          </div>

          <div className="progress-bar" style={{ marginBottom: '24px' }}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>

          <div className="question-card glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
               <div className="q-number">Question {currentQ + 1}</div>
               <div className="badge badge-violet">{question.marks} Marks</div>
            </div>
            
            <div className="q-text">{question.questionText}</div>
            
            {question.type === 'multi-select' && (
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', marginBottom: '16px' }}>
                * Select all that apply
              </div>
            )}

            <div className="options-list">
              {question.options.map((opt, idx) => (
                <div 
                  key={opt._id} 
                  className={`option-item ${selectedOpts.includes(idx) ? 'selected' : ''}`}
                  onClick={() => handleOptionToggle(question._id, idx, question.type)}
                >
                  <div className="option-radio" style={question.type === 'multi-select' ? { borderRadius: '4px' } : {}}></div>
                  <div className="option-text">{opt.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button 
              className="btn btn-secondary" 
              disabled={currentQ === 0}
              onClick={() => setCurrentQ(prev => prev - 1)}
            >
              ← Previous
            </button>
            
            <button 
              className="btn btn-secondary"
              onClick={() => document.getElementById('q-nav').classList.toggle('show')}
            >
              Menu
            </button>

            {currentQ === quiz.questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => submitFinal(false)} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Quiz 🚀'}
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setCurrentQ(prev => prev + 1)}>
                Next →
              </button>
            )}
          </div>

          {/* Nav Drawer (Simple inline for now) */}
          <div id="q-nav" className="glass-card" style={{ marginTop: '24px', padding: '16px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase' }}>Question Navigator</div>
            <div className="question-nav" style={{ padding: 0 }}>
              {quiz.questions.map((q, idx) => (
                <button
                  key={q._id}
                  className={`q-nav-btn ${currentQ === idx ? 'current' : ''} ${answers[q._id] && answers[q._id].length > 0 ? 'answered' : ''}`}
                  onClick={() => setCurrentQ(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
