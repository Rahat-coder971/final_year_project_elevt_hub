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
      navigate('/ai-tools');
      return;
    }
    setResult(JSON.parse(stored));
    if (storedTopics) setTopics(JSON.parse(storedTopics));
  }, [navigate]);

  if (!result) return null;

  // Prepare chart data: Merge topics with scores
  const chartData = topics.map(topic => {
    const isStrength = (result.strengths || []).some(s => s.toLowerCase().includes(topic.toLowerCase()));
    const isWeakness = (result.weakConcepts || []).some(w => w.toLowerCase().includes(topic.toLowerCase()));
    let score = 70; // baseline
    if (isStrength) score = 95;
    if (isWeakness) score = 40;
    return { subject: topic, A: score, fullMark: 100 };
  });

  return (
    <div className="results-page-wrapper">
      <div className="results-container">
        <header className="results-header">
          <h2 className="text-2xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Interview Performance Report</h2>
          <div className="flex gap-2">
            <button 
              className="px-4 py-2 border border-white/10 hover:bg-white/10 text-white rounded-lg text-sm font-semibold transition-all" 
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </button>
            <button 
              className="px-4 py-2 border border-white/10 hover:bg-white/10 text-white rounded-lg text-sm font-semibold transition-all" 
              onClick={() => navigate('/ai-tools')}
            >
              Back to AI Tools
            </button>
          </div>
        </header>

        <div className="results-grid">
          {/* SCORE OVERVIEW */}
          <div className="glass-card score-card">
            <ScoreGauge score={result.finalScore} />
            <div className="score-details">
              <div className="score-metric">
                <span className="metric-label">Status</span>
                <span className={`text-sm font-extrabold ${result.status === 'Passed' ? 'text-green-500' : 'text-red-500'}`}>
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
            <h3 className="font-bold text-white mb-4">Skill Mastery Analysis</h3>
            <div className="chart-wrapper">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Score"
                      dataKey="A"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500 italic text-sm">
                  No topics to display.
                </div>
              )}
            </div>
          </div>

          {/* STRENGTHS & WEAKNESSES */}
          <div className="glass-card analysis-card">
            <h3 className="font-bold text-white">Detailed Breakdown</h3>
            <div className="breakdown-columns">
              <div className="breakdown-col">
                <h4 className="col-title success">✨ Key Strengths</h4>
                <ul className="breakdown-list">
                  {(result.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                  {(!result.strengths || result.strengths.length === 0) && <li className="muted">No strengths highlighted.</li>}
                </ul>
              </div>
              <div className="breakdown-col">
                <h4 className="col-title danger">🎯 Growth Areas</h4>
                <ul className="breakdown-list">
                  {(result.weakConcepts || []).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                  {(!result.weakConcepts || result.weakConcepts.length === 0) && <li className="muted">No major weaknesses found!</li>}
                </ul>
              </div>
            </div>
          </div>

          {/* AI COACH ADVICE */}
          <div className="glass-card coach-card">
            <div className="coach-header">
              <span className="coach-icon">🧠</span>
              <h3 className="font-bold text-white text-lg">AI Coach Advice</h3>
            </div>
            <p className="coach-text">{result.aiCoachAdvice}</p>
          </div>
        </div>

        <div className="results-actions">
          <button 
            id="retake-interview-btn" 
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-indigo-500/20 transition-all" 
            onClick={() => navigate('/practice-interview')}
          >
            Start New Practice Session
          </button>
        </div>
      </div>
    </div>
  );
}
