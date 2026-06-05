import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import ChatBubble from '../components/ChatBubble';
import VoiceButton from '../components/VoiceButton';
import AIAvatar from '../components/AIAvatar';
import ProgressBar from '../components/ProgressBar';
import * as api from '../api';
import './InterviewPage.css';
import { FaLock, FaArrowLeft, FaCheckCircle, FaRobot } from 'react-icons/fa';

const SESSION_KEY = 'ai_interview_session';

export default function InterviewPage() {
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();
  const { transcript, isListening, isSupported, start, stop, clear } = useSpeechRecognition();
  const { speak, stop: stopSpeech, isMuted, toggleMute, isSpeaking } = useTextToSpeech();

  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const id = self.crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  });

  const [roadmap, setRoadmap] = useState(null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(true);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [questionNumber, setQuestionNumber] = useState(0);
  const [status, setStatus] = useState('connecting'); // connecting | starting | interviewing | thinking | evaluating | done
  const [statusMsg, setStatusMsg] = useState('Connecting to server...');
  const [error, setError] = useState(null);
  const chatEndRef = useRef(null);
  const hasStarted = useRef(false);

  // 1. Fetch Student Roadmap and calculate completed topics
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const { data } = await api.fetchRoadmap();
        if (data && data.milestones) {
          setRoadmap(data);
          const topics = [];
          data.milestones.forEach(milestone => {
            const isMilestoneCompleted = milestone.status === 'completed';
            if (milestone.sections) {
              milestone.sections.forEach(section => {
                const isSectionCompleted = section.status === 'completed' || isMilestoneCompleted;
                if (isSectionCompleted) {
                  // Add section title as general topic
                  topics.push(section.title);
                  
                  // Add all chapters from this completed section as specific topics
                  if (section.chapters && section.chapters.length > 0) {
                    section.chapters.forEach(chapter => {
                      topics.push(chapter.title);
                    });
                  }
                } else {
                  // Fallback: If section is active but some chapters are individually completed
                  if (section.chapters && section.chapters.length > 0) {
                    section.chapters.forEach(chapter => {
                      if (chapter.completed) {
                        topics.push(chapter.title);
                      }
                    });
                  }
                }
              });
            }
          });
          setCompletedTopics(topics);
        }
      } catch (err) {
        console.error('Failed to fetch student roadmap:', err);
      } finally {
        setLoadingTopics(false);
      }
    };

    fetchTopics();
  }, []);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  // Sync voice transcript to input
  useEffect(() => {
    if (transcript) setInputText(transcript);
  }, [transcript]);

  // Socket event subscription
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

      // Save evaluation and sync progress
      api.savePracticeInterview({ sessionId, completedTopics, transcript })
        .then(res => {
          if (res.data && res.data.success) {
            sessionStorage.setItem('interview_result', JSON.stringify(res.data.evaluation));
            sessionStorage.setItem('interview_topics', JSON.stringify(completedTopics));
            navigate('/practice-interview/results');
          }
        })
        .catch((err) => {
          console.error(err);
          setStatusMsg('Error generating evaluation.');
        });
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
  }, [socket, sessionId, navigate, speak, completedTopics]);

  // Start interview once socket is connected and completed topics exist
  useEffect(() => {
    if (!socket || !isConnected || hasStarted.current || completedTopics.length === 0) return;
    hasStarted.current = true;
    setStatus('starting');
    socket.emit('start_interview', { sessionId, completedTopics });
  }, [socket, isConnected, sessionId, completedTopics]);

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

  // Exit / quit session handler
  const handleQuit = () => {
    if (window.confirm("Are you sure you want to exit the practice interview? Your current progress will be lost.")) {
      stop();
      stopSpeech();
      sessionStorage.removeItem(SESSION_KEY);
      navigate('/ai-tools');
    }
  };

  if (loadingTopics) {
    return (
      <div className="interview-layout flex items-center justify-center min-h-screen bg-[#0a0a0c]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 font-medium">Scanning learning roadmap...</p>
        </div>
      </div>
    );
  }

  // Warning screen for empty completed topics (Loophole fix)
  if (completedTopics.length === 0) {
    return (
      <div className="interview-layout flex items-center justify-center min-h-screen bg-[#0a0a0c] p-6 text-center">
        <div className="max-w-md bg-[#0f172a]/80 border border-white/10 rounded-2xl p-8 backdrop-blur-md shadow-2xl space-y-6 animate-fade-in-up">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto text-2xl shadow-lg">
            <FaLock />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white tracking-tight">To continue virtual interview first complete at least one module</h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your AI Technical Interviewer tailors practice questions dynamically based on topics you have completed on your learning path.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={() => navigate('/ai-tools')}
              className="flex-1 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-bold rounded-xl text-sm transition-all"
            >
              Back to AI Tools
            </button>
            <button
              onClick={() => navigate('/roadmap')}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
            >
              Go to Roadmap →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isInputDisabled = status === 'thinking' || status === 'evaluating' || status === 'connecting' || status === 'starting';

  return (
    <div className="interview-layout">
      {/* Header */}
      <header className="interview-header">
        <div className="interview-header-left">
          <div className="brand-dot" />
          <span className="brand-name">AI Practice Interviewer</span>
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
          <button 
            onClick={handleQuit}
            className="px-4 py-2 border border-red-500/30 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1"
          >
            ❌ Exit
          </button>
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
              <div className="thinking-indicator flex justify-center items-center gap-2 text-indigo-400 text-xs py-4">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                <span className="ml-1 text-gray-500">Interviewer is formulating response...</span>
              </div>
            )}

            {error && (
              <div className="interview-error-banner animate-bounce-in">
                <div className="error-msg">⚠️ {error}</div>
                <button className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-semibold" onClick={handleRetry}>Retry</button>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-area">
            <div className="input-row">
              <textarea
                className="answer-textarea"
                placeholder={isInputDisabled ? 'AI is speaking...' : 'Type or speak your answer...'}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isInputDisabled}
                rows={2}
              />
              <button 
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-indigo-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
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
            
            <h3 className="mt-4 font-bold text-white">Voice Controller</h3>
            <p className="text-xs text-gray-400 mt-1 mb-6">
              {isSupported ? 'Click the mic and talk to the interviewer' : 'Speech recognition not supported in this browser'}
            </p>

            <VoiceButton 
              isListening={isListening} 
              onStart={start} 
              onStop={stop} 
              disabled={isInputDisabled || !isSupported} 
            />

            <div className="scope-card">
              <p className="scope-title">🎯 Interview Scope</p>
              <div className="scope-list">
                {completedTopics.slice(0, 8).map((topic, idx) => (
                  <div key={idx} className="scope-item">
                    <span className="scope-dot" />
                    <span className="text-gray-300 font-medium truncate" title={topic}>{topic}</span>
                  </div>
                ))}
                {completedTopics.length > 8 && (
                  <div className="text-xs text-indigo-400 font-semibold pt-1">
                    + {completedTopics.length - 8} more topics in scope
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
