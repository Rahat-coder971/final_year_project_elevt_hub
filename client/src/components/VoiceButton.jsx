import React from 'react';
import './VoiceButton.css';

export default function VoiceButton({ isListening, onStart, onStop, disabled }) {
  const handleClick = () => {
    if (disabled) return;
    if (isListening) onStop();
    else onStart();
  };

  return (
    <button
      className={`voice-btn ${isListening ? 'listening' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={handleClick}
      title={isListening ? 'Stop recording' : 'Start voice input'}
      aria-label={isListening ? 'Stop recording' : 'Start voice input'}
      id="voice-input-button"
    >
      {/* Pulse rings when listening */}
      {isListening && (
        <>
          <span className="ring ring-1" />
          <span className="ring ring-2" />
        </>
      )}

      {/* Mic icon or waveform */}
      <span className="voice-icon">
        {isListening ? (
          <span className="waveform">
            {[1,2,3,4,5].map(i => (
              <span key={i} className="bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </span>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
        )}
      </span>

      <span className="voice-label">
        {isListening ? 'Listening...' : 'Speak'}
      </span>
    </button>
  );
}
