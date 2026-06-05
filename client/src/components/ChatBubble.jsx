import React from 'react';
import './ChatBubble.css';

const AIIcon = () => (
  <div className="bubble-avatar ai-avatar" aria-label="AI Interviewer">
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
    </svg>
  </div>
);

const StudentIcon = () => (
  <div className="bubble-avatar student-avatar" aria-label="You">
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
    </svg>
  </div>
);

export default function ChatBubble({ role, text, isNew }) {
  const isAI = role === 'ai';

  return (
    <div className={`bubble-wrapper ${isAI ? 'ai' : 'student'} ${isNew ? 'is-new' : ''}`}>
      {isAI && <AIIcon />}
      <div className={`bubble ${isAI ? 'bubble-ai' : 'bubble-student'}`}>
        <span className="bubble-role">{isAI ? 'AI Interviewer' : 'You'}</span>
        <p className="bubble-text">{text}</p>
      </div>
      {!isAI && <StudentIcon />}
    </div>
  );
}
