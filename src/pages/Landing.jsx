import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="page">
      <div className="container">
        <section className="hero fade-in">
          <h1>
            Master Your Knowledge<br />
            with <span className="gradient-text">QuizMaster</span>
          </h1>
          <p className="hero-sub">
            A secure, real-time quiz platform where students take scheduled quizzes 
            and track their performance — all in a beautiful, distraction-free environment.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Sign In</Link>
          </div>
        </section>

        <div className="features-grid slide-up">
          {[
            { icon: '⏱️', title: 'Scheduled Quizzes', desc: 'Quizzes with precise start and end times. Never miss an assessment window.' },
            { icon: '🔒', title: 'Secure & Fair', desc: 'Anti-cheat measures, server-side grading, and tab-switch detection for integrity.' },
            { icon: '📊', title: 'Instant Results', desc: 'Get your scores immediately after submission with detailed breakdowns.' },
            { icon: '✉️', title: 'Email Verified', desc: 'OTP-based email verification ensures every account is authentic.' },
            { icon: '🎯', title: 'Multiple Question Types', desc: 'MCQ and multi-select questions with explanations after quiz ends.' },
            { icon: '📱', title: 'Responsive Design', desc: 'Take quizzes on any device — desktop, tablet, or mobile.' }
          ].map((f, i) => (
            <div key={i} className="feature-card glass-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
