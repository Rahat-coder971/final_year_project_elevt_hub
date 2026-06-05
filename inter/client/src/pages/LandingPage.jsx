import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const dummyRoadmap = [
  {
    milestone: "Frontend Foundations",
    status: "completed",
    chapters: [
      { title: "HTML5 & Semantic Tags", status: "completed" },
      { title: "CSS Flexbox & Grid", status: "completed" },
      { title: "React Hooks (useState, useEffect)", status: "completed" }
    ]
  },
  {
    milestone: "Backend Development",
    status: "in-progress",
    chapters: [
      { title: "Node.js Basics", status: "completed" },
      { title: "Express Routing", status: "pending" },
      { title: "MongoDB Schema Design", status: "pending" }
    ]
  }
];

export default function LandingPage() {
  const navigate = useNavigate();

  const completedChapters = dummyRoadmap.flatMap(m => m.chapters).filter(c => c.status === 'completed');

  return (
    <div className="landing-container">
      <div className="background-blobs">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      <main className="hero-section container">
        <div className="hero-content animate-fade-up">
          <div className="badge badge-info mb-8">AI POWERED MASTERING</div>
          <h1 className="hero-title">
            Your Personalized <br />
            <span className="text-gradient">AI Technical Interview</span>
          </h1>
          <p className="hero-subtitle">
            Practice concepts you've mastered. Get real-time feedback and a detailed performance breakdown powered by Google Gemini 1.5 Flash.
          </p>

          <div className="cta-group">
            <button
              id="start-interview-btn"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/interview')}
            >
              Start Practice Interview
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
              </svg>
            </button>
            <p className="voice-note">
              <span className="mic-icon">🎙️</span> Requires Microphone access
            </p>
          </div>
        </div>

        <div className="roadmap-preview glass-card animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="roadmap-header">
            <h3>Current Roadmap Progress</h3>
            <span className="badge badge-success">{completedChapters.length} Chapters Completed</span>
          </div>

          <div className="roadmap-milestones">
            {dummyRoadmap.map((m, idx) => (
              <div key={idx} className="milestone-card">
                <div className="milestone-title">
                  <div className={`status-icon ${m.status}`} />
                  <span>{m.milestone}</span>
                  <span className={`status-badge ${m.status}`}>{m.status}</span>
                </div>
                <ul className="chapter-list">
                  {m.chapters.map((c, cIdx) => (
                    <li key={cIdx} className={c.status}>
                      <span className="dot" />
                      {c.title}
                      {c.status === 'completed' && <span className="check">✓</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="ai-notice">
            <div className="ai-icon">✨</div>
            <p>The AI will only interview you on your <strong>Completed</strong> topics.</p>
          </div>
        </div>
      </main>

      <footer className="landing-footer container">
        <div className="tech-stack">
          <span>Powered by</span>
          <span className="tech-item">Google Gemini 1.5 Flash</span>
          <span className="tech-divider">•</span>
          <span className="tech-item">Web Speech API</span>
          <span className="tech-divider">•</span>
          <span className="tech-item">Socket.IO</span>
          <span className="tech-divider">•</span>
          <span className="tech-item">MERN Stack</span>
        </div>
      </footer>
    </div>
  );
}
