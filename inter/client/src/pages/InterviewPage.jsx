import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useSocket } from '../hooks/useSocket';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import ChatBubble from '../components/ChatBubble';
import VoiceButton from '../components/VoiceButton';
import AIAvatar from '../components/AIAvatar';
import ProgressBar from '../components/ProgressBar';
import './InterviewPage.css';

// The dummy roadmap — AI only interviews on completed topics
const dummyRoadmap = [
  {
    milestone: 'Frontend Foundations', status: 'completed',
    chapters: [
      { title: 'HTML5 & Semantic Tags', status: 'completed' },
      { title: 'CSS Flexbox & Grid', status: 'completed' },
      { title: 'React Hooks (useState, useEffect)', status: 'completed' },
    ],
  },
  {
    milestone: 'Backend Development', status: 'in-progress',
    chapters: [
      { title: 'Node.js Basics', status: 'completed' },
      { title: 'Express Routing', status: 'pending' },
      { title: 'MongoDB Schema Design', status: 'pending' },
    ],
  },
];

const getCompletedTopics = (roadmap) => {
  const topics = [];
  roadmap.forEach(m => {
    m.chapters.forEach(c => {
      if (c.status === 'completed') topics.push(c.title);
    });
  });
  return topics;
};

const completedTopics = getCompletedTopics(dummyRoadmap);
const SESSION_KEY = 'ai_interview_session';

export default function InterviewPage() {
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();
  const { transcript, isListening, isSupported, start, stop, clear } = useSpeechRecognition();
  const { speak, stop: stopSpeech, isMuted, toggleMute, isSpeaking } = useTextToSpeech();

  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const id = uuidv4();
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  });

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [questionNumber, setQuestionNumber] = useState(0);
  const [status, setStatus] = useState('connecting'); // connecting | starting | interviewing | thinking | evaluating | done
  const [statusMsg, setStatusMsg] = useState('Connecting to server...');
  const [error, setError] = useState(null);
  const chatEndRef = useRef(null);
  const hasStarted = useRef(false);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  // Sync voice transcript to input
  useEffect(() => {
    if (transcript) setInputText(transcript);
  }, [transcript]);

  // Socket setup
  useEffect(() => {
    if (!socket) return;

    socket.on('interview_status', ({ status: s, message }) => {
      setStatus(s === 'thinking' ? 'thinking' : 'interviewing');
      setError(null);
      if (message) setStatusMsg(message);
    });

    socket.on('new_question', ({ text, questionNumber: qn }) => {
      setMessages(prev => [...prev, { role: 'ai', text, id: Date.now() }]);
      setQuestionNumber(qn);
      setStatus('interviewing');
      setStatusMsg('');
      speak(text);
    });

    socket.on('interview_complete', ({ transcript, completedTopics }) => {
      const closingText = 'Thank you. I am now generating your honest performance analysis.';
      setMessages(prev => [...prev, { role: 'ai', text: closingText, id: Date.now() }]);
      setStatus('evaluating');
      setStatusMsg('Generating analysis...');
      speak(closingText);

      fetch('/api/interview/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, studentId: 'guest', completedTopics, transcript }),
      })
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            sessionStorage.setItem('interview_result', JSON.stringify(data.evaluation));
            sessionStorage.setItem('interview_topics', JSON.stringify(completedTopics));
            navigate('/results');
          }
        })
        .catch(() => setStatusMsg('Error generating evaluation.'));
    });

    socket.on('interview_error', ({ message }) => {
      setStatus('interviewing');
      setError(message);
      setStatusMsg('');
    });

    return () => {
      socket.off('interview_status');
      socket.off('new_question');
      socket.off('interview_complete');
      socket.off('interview_error');
    };
  }, [socket, sessionId, navigate, speak]);

  // Start interview once connected
  useEffect(() => {
    if (!socket || !isConnected || hasStarted.current) return;
    hasStarted.current = true;
    setStatus('starting');
    socket.emit('start_interview', { sessionId, completedTopics });
  }, [socket, isConnected, sessionId]);

  const sendAnswer = useCallback(() => {
    const text = inputText.trim();
    if (!text || status === 'thinking' || status === 'evaluating') return;

    if (isListening) stop();
    stopSpeech();
    setMessages(prev => [...prev, { role: 'student', text, id: Date.now() }]);
    setInputText('');
    clear();
    setStatus('thinking');
    socket.emit('student_answer', { sessionId, answer: text });
  }, [inputText, status, isListening, stop, clear, socket, sessionId, stopSpeech]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendAnswer();
    }
  };

  const handleRetry = () => {
    if (messages.length === 0) {
      hasStarted.current = false;
      setStatus('starting');
      setError(null);
      socket.emit('start_interview', { sessionId, completedTopics });
    } else {
      const lastStudentMsg = [...messages].reverse().find(m => m.role === 'student');
      if (lastStudentMsg) {
        setError(null);
        setStatus('thinking');
        socket.emit('student_answer', { sessionId, answer: lastStudentMsg.text });
      }
    }
  };

  const isInputDisabled = status === 'thinking' || status === 'evaluating' || status === 'connecting' || status === 'starting';

  return (
    <div className="interview-layout">
      {/* Header */}
      <header className="interview-header">
        <div className="interview-header-left">
          <div className="brand-dot" />
          <span className="brand-name">AI Interviewer</span>
          <div className={`conn-badge ${isConnected ? 'connected' : 'disconnected'}`}>
            <span className="conn-dot" />
            {isConnected ? 'Live' : 'Connecting'}
          </div>
        </div>
        
        <div className="interview-header-center">
          {questionNumber > 0 && (
            <ProgressBar current={questionNumber} total={4} />
          )}
        </div>

        <div className="interview-header-right">
          <button className={`btn-icon mute-btn ${isMuted ? 'muted' : ''}`} onClick={toggleMute}>
            {isMuted ? '🔇' : '🔊'}
          </button>
          <div className="topics-badge">
             {completedTopics.length} topics in scope
          </div>
        </div>
      </header>

      <div className="interview-body">
        {/* LEFT — Chat Panel */}
        <div className="chat-panel">
          <div className="chat-messages">
            <div className="messages-list">
              {messages.map((msg, i) => (
                <ChatBubble key={msg.id || i} role={msg.role} text={msg.text} isNew={i === messages.length - 1} />
              ))}
            </div>
            
            {status === 'thinking' && (
              <div className="thinking-indicator">
                <div className="thinking-dots"><span /><span /><span /></div>
                <span>AI is thinking...</span>
              </div>
            )}

            {error && (
              <div className="interview-error-banner animate-bounce-in">
                <div className="error-msg">⚠️ {error}</div>
                <button className="btn btn-ghost btn-sm" onClick={handleRetry}>Retry</button>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-area">
            <div className="input-row">
              <textarea
                className="answer-textarea"
                placeholder={isInputDisabled ? 'Waiting...' : 'Type or speak your answer...'}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isInputDisabled}
                rows={2}
              />
              <button 
                className="send-btn btn btn-primary" 
                onClick={sendAnswer} 
                disabled={isInputDisabled || !inputText.trim()}
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT — Voice Panel */}
        <div className="voice-panel">
          <div className="voice-panel-inner glass-card">
            <AIAvatar isSpeaking={isSpeaking} status={status} />
            
            <h3 style={{ marginTop: 16 }}>Voice Control</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 24 }}>
              {isSupported ? 'Click the mic and talk to the system' : 'Speech not available'}
            </p>

            <VoiceButton 
              isListening={isListening} 
              onStart={start} 
              onStop={stop} 
              disabled={isInputDisabled || !isSupported} 
            />

            <div className="scope-card">
              <p className="scope-title">🎯 Interview Scope</p>
              {dummyRoadmap.map(m => (
                <div key={m.milestone} className="scope-milestone">
                   <div className={`scope-chapter ${m.status === 'completed' ? 'completed' : ''}`}>
                      <span className="scope-dot" />
                      <strong>{m.milestone}</strong>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
