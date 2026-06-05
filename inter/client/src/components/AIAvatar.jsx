import React from 'react';
import './AIAvatar.css';

/**
 * AIAvatar component that reacts to isSpeaking state.
 */
export default function AIAvatar({ isSpeaking, status }) {
  return (
    <div className={`ai-avatar-container ${isSpeaking ? 'is-speaking' : ''}`}>
      <div className="ai-profile-card glass-card shadow-premium">
        <div className="ai-avatar-circle">
          <div className="ai-avatar-inner">
            <div className="ai-face-dot" />
            <div className="ai-face-ring" />
          </div>
          {isSpeaking && <div className="ai-waves-container">
            <div className="ai-wave wave-1" />
            <div className="ai-wave wave-2" />
            <div className="ai-wave wave-3" />
          </div>}
        </div>
        
        <div className="ai-info">
          <h4 className="ai-name">Senior AI Interviewer</h4>
          <p className="ai-role">
            {status === 'thinking' ? '💡 Processing...' :
             isSpeaking ? '🗣️ Speaking...' : '👤 Listening...'}
          </p>
        </div>

        <div className={`ai-voice-bars ${isSpeaking ? 'active' : ''}`}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className="voice-bar" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
