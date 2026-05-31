import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast, { Toaster } from 'react-hot-toast';

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Quiz Details
  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    category: 'General',
    duration: 30,
    startTime: '',
    endTime: '',
    passingMarks: 0,
    shuffleQuestions: true
  });

  // Questions Array
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      type: 'mcq',
      marks: 1,
      explanation: '',
      options: [
        { text: '', isCorrect: true },
        { text: '', isCorrect: false }
      ]
    }
  ]);

  const handleQuizChange = (e) => setQuiz({ ...quiz, [e.target.name]: e.target.value });

  const handleQuestionChange = (qIndex, field, value) => {
    const newQs = [...questions];
    newQs[qIndex][field] = value;
    setQuestions(newQs);
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const newQs = [...questions];
    newQs[qIndex].options[optIndex].text = value;
    setQuestions(newQs);
  };

  const toggleCorrect = (qIndex, optIndex) => {
    const newQs = [...questions];
    const qType = newQs[qIndex].type;
    
    if (qType === 'mcq') {
      // Only one correct option
      newQs[qIndex].options.forEach((o, i) => o.isCorrect = (i === optIndex));
    } else {
      // Toggle for multi-select
      newQs[qIndex].options[optIndex].isCorrect = !newQs[qIndex].options[optIndex].isCorrect;
    }
    setQuestions(newQs);
  };

  const addOption = (qIndex) => {
    const newQs = [...questions];
    if (newQs[qIndex].options.length < 6) {
      newQs[qIndex].options.push({ text: '', isCorrect: false });
      setQuestions(newQs);
    } else {
      toast.error('Maximum 6 options allowed');
    }
  };

  const removeOption = (qIndex, optIndex) => {
    const newQs = [...questions];
    if (newQs[qIndex].options.length > 2) {
      newQs[qIndex].options.splice(optIndex, 1);
      // Ensure at least one correct option if we deleted the only one
      if (!newQs[qIndex].options.some(o => o.isCorrect)) {
        newQs[qIndex].options[0].isCorrect = true;
      }
      setQuestions(newQs);
    } else {
      toast.error('Minimum 2 options required');
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      questionText: '', type: 'mcq', marks: 1, explanation: '',
      options: [{ text: '', isCorrect: true }, { text: '', isCorrect: false }]
    }]);
  };

  const removeQuestion = (qIndex) => {
    if (questions.length > 1) {
      const newQs = [...questions];
      newQs.splice(qIndex, 1);
      setQuestions(newQs);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation handled by required attributes, but let's check options
    for (let i=0; i<questions.length; i++) {
      if (!questions[i].options.some(o => o.isCorrect)) {
        return toast.error(`Question ${i+1} must have at least one correct answer`);
      }
    }

    if (new Date(quiz.endTime) <= new Date(quiz.startTime)) {
      return toast.error('End time must be after start time');
    }

    setLoading(true);
    try {
      const payload = { ...quiz, questions };
      const { data } = await API.post('/admin/quizzes', payload);
      if (data.success) {
        toast.success('Quiz created successfully!');
        setTimeout(() => navigate('/admin'), 1500);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  // Set default dates for form (today to tomorrow)
  useEffect(() => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000; // offset in milliseconds
    const localNow = new Date(now.getTime() - tzOffset);
    
    const startStr = localNow.toISOString().slice(0, 16);
    
    const tomorrow = new Date(localNow.getTime() + 24 * 60 * 60 * 1000);
    const endStr = tomorrow.toISOString().slice(0, 16);
    
    setQuiz(prev => ({ ...prev, startTime: startStr, endTime: endStr }));
  }, []);

  return (
    <div className="page">
      <Toaster position="top-right" theme="dark" />
      <div className="container slide-up" style={{ maxWidth: '900px' }}>
        
        <div className="admin-header">
          <h1>Create New Quiz</h1>
          <button onClick={handleSubmit} className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Save & Publish Quiz'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Settings Section */}
          <div className="glass-card" style={{ padding: '32px', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '24px', color: 'var(--accent-violet)' }}>1. Quiz Settings</h2>
            <div className="form-grid">
              <div className="input-group full-width">
                <label>Quiz Title</label>
                <input type="text" name="title" className="input-field" value={quiz.title} onChange={handleQuizChange} required placeholder="e.g. Midterm Physics Exam" />
              </div>
              <div className="input-group full-width">
                <label>Description (Optional)</label>
                <textarea name="description" className="input-field" value={quiz.description} onChange={handleQuizChange} placeholder="Brief instructions for students..." />
              </div>
              <div className="input-group">
                <label>Category</label>
                <input type="text" name="category" className="input-field" value={quiz.category} onChange={handleQuizChange} required />
              </div>
              <div className="input-group">
                <label>Duration (Minutes)</label>
                <input type="number" name="duration" min="1" className="input-field" value={quiz.duration} onChange={handleQuizChange} required />
              </div>
              <div className="input-group">
                <label>Start Time</label>
                <input type="datetime-local" name="startTime" className="input-field" value={quiz.startTime} onChange={handleQuizChange} required />
              </div>
              <div className="input-group">
                <label>End Time</label>
                <input type="datetime-local" name="endTime" className="input-field" value={quiz.endTime} onChange={handleQuizChange} required />
              </div>
              <div className="input-group">
                <label>Passing Marks</label>
                <input type="number" name="passingMarks" min="0" className="input-field" value={quiz.passingMarks} onChange={handleQuizChange} required />
              </div>
              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '12px', marginTop: 'auto', marginBottom: '12px' }}>
                <input type="checkbox" id="shuffle" checked={quiz.shuffleQuestions} onChange={e => setQuiz({...quiz, shuffleQuestions: e.target.checked})} style={{ width: '18px', height: '18px' }} />
                <label htmlFor="shuffle" style={{ textTransform: 'none', fontSize: '0.9rem', cursor: 'pointer' }}>Shuffle questions for each student</label>
              </div>
            </div>
          </div>

          {/* Questions Section */}
          <div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '24px', color: 'var(--accent-cyan)' }}>2. Questions Builder</h2>
            
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="question-builder glass-card">
                <div className="q-header">
                  <div style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Question {qIndex + 1}</div>
                  <button type="button" onClick={() => removeQuestion(qIndex)} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-rose)', border: 'none' }}>Remove</button>
                </div>
                
                <div className="form-grid" style={{ marginBottom: '20px' }}>
                  <div className="input-group full-width">
                    <label>Question Text</label>
                    <textarea className="input-field" value={q.questionText} onChange={e => handleQuestionChange(qIndex, 'questionText', e.target.value)} required rows="2" />
                  </div>
                  <div className="input-group">
                    <label>Question Type</label>
                    <select className="input-field" value={q.type} onChange={e => {
                      handleQuestionChange(qIndex, 'type', e.target.value);
                      // Reset correct options if switching types
                      if (e.target.value === 'mcq') {
                        const newQs = [...questions];
                        newQs[qIndex].options.forEach((o, i) => o.isCorrect = (i === 0));
                        setQuestions(newQs);
                      }
                    }}>
                      <option value="mcq">Single Choice (MCQ)</option>
                      <option value="multi-select">Multiple Choice (Multi-select)</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Marks</label>
                    <input type="number" min="1" className="input-field" value={q.marks} onChange={e => handleQuestionChange(qIndex, 'marks', parseInt(e.target.value) || 1)} required />
                  </div>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>Options</label>
                  
                  {q.options.map((opt, optIndex) => (
                    <div key={optIndex} className="option-row">
                      <button 
                        type="button"
                        className={`correct-toggle ${opt.isCorrect ? 'active' : ''}`}
                        onClick={() => toggleCorrect(qIndex, optIndex)}
                        title="Mark as correct answer"
                      >
                        {opt.isCorrect ? '✓ Correct' : 'Mark Correct'}
                      </button>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={opt.text} 
                        onChange={e => handleOptionChange(qIndex, optIndex, e.target.value)} 
                        placeholder={`Option ${optIndex + 1}`} 
                        required 
                      />
                      <button type="button" onClick={() => removeOption(qIndex, optIndex)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 8px' }}>×</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => addOption(qIndex)} className="btn btn-secondary btn-sm" style={{ marginTop: '12px' }}>+ Add Option</button>
                </div>

                <div className="input-group" style={{ marginTop: '20px' }}>
                  <label>Explanation (Shown to student after quiz ends)</label>
                  <textarea className="input-field" value={q.explanation} onChange={e => handleQuestionChange(qIndex, 'explanation', e.target.value)} rows="2" placeholder="Explain the correct answer..." />
                </div>
              </div>
            ))}

            <button type="button" onClick={addQuestion} className="btn btn-secondary btn-block" style={{ borderStyle: 'dashed', padding: '20px', marginBottom: '40px' }}>
              + Add Another Question
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
