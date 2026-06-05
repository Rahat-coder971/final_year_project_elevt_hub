import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import ScoreGauge from '../components/ScoreGauge';
import './ResultsPage.css';

export default function ResultsPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    const stored = sessionStorage.getItem('interview_result');
    const storedTopics = sessionStorage.getItem('interview_topics');
    if (!stored) {
      navigate('/');
      return;
    }
    setResult(JSON.parse(stored));
    if (storedTopics) setTopics(JSON.parse(storedTopics));
  }, [navigate]);

  if (!result) return null;

  // Prepare chart data: Merge topics with scores
  // If result.strengths maps to a topic, score it higher
  const chartData = topics.map(topic => {
    const isStrength = (result.strengths || []).some(s => s.toLowerCase().includes(topic.toLowerCase()));
    const isWeakness = (result.weakConcepts || []).some(w => w.toLowerCase().includes(topic.toLowerCase()));
    let score = 70; // baseline
    if (isStrength) score = 95;
    if (isWeakness) score = 40;
    return { subject: topic, A: score, fullMark: 100 };
  });

  return (
    <div className="results-container container animate-fade-in">
      <header className="results-header">
        <h2 className="text-gradient">Interview Performance Report</h2>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Home</button>
      </header>

      <div className="results-grid">
        {/* SCORE OVERVIEW */}
        <div className="glass-card score-card">
          <ScoreGauge score={result.finalScore} />
          <div className="score-details">
            <div className="score-metric">
              <span className="metric-label">Status</span>
              <span className={`badge badge-${result.status === 'Passed' ? 'success' : 'danger'}`}>
                {result.status}
              </span>
            </div>
            <div className="score-metric">
              <span className="metric-label">Technical</span>
              <span className="metric-value">{result.technicalAccuracy}%</span>
            </div>
            <div className="score-metric">
              <span className="metric-label">Communication</span>
              <span className="metric-value">{result.communicationScore}%</span>
            </div>
            <div className="score-metric">
              <span className="metric-label">Context</span>
              <span className="metric-value">{result.contextRelevance}%</span>
            </div>
          </div>
        </div>

        {/* RADAR CHART */}
        <div className="glass-card radar-card">
          <h3>Skill Mastery Analysis</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Score"
                  dataKey="A"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* STRENGTHS & WEAKNESSES */}
        <div className="glass-card analysis-card">
          <h3>Detailed Breakdown</h3>
          <div className="breakdown-columns">
            <div className="breakdown-col">
              <h4 className="col-title success">✨ Key Strengths</h4>
              <ul className="breakdown-list">
                {(result.strengths || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
                {result.strengths?.length === 0 && <li className="muted">No strengths highlighted.</li>}
              </ul>
            </div>
            <div className="breakdown-col">
              <h4 className="col-title danger">🎯 Growth Areas</h4>
              <ul className="breakdown-list">
                {(result.weakConcepts || []).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
                {result.weakConcepts?.length === 0 && <li className="muted">No major weaknesses found!</li>}
              </ul>
            </div>
          </div>
        </div>

        {/* AI COACH ADVICE */}
        <div className="glass-card coach-card">
          <div className="coach-header">
            <span className="coach-icon">🧠</span>
            <h3>AI Coach Advice</h3>
          </div>
          <p className="coach-text">{result.aiCoachAdvice}</p>
        </div>
      </div>

      <div className="results-actions">
        <button id="retake-interview-btn" className="btn btn-primary" onClick={() => navigate('/interview')}>
          Start New Practice Session
        </button>
      </div>
    </div>
  );
}
