const { startInterview, continueInterview } = require('../services/geminiService');

// Track in-memory interview sessions
const sessions = new Map();

const registerInterviewSocket = (io, socket) => {
  // Client starts a new interview session
  socket.on('start_interview', async ({ sessionId, completedTopics }) => {
    try {
      console.log(`[Socket] Starting practice interview for session: ${sessionId} with topics:`, completedTopics);
      
      // Initialize session state
      sessions.set(sessionId, {
        completedTopics,
        transcript: [],
        questionCount: 0,
      });

      socket.emit('interview_status', { status: 'started', message: 'Interview started!' });

      // Get first question from Gemini
      const firstQuestion = await startInterview(completedTopics);

      const session = sessions.get(sessionId);
      if (session) {
        session.transcript.push({ role: 'ai', text: firstQuestion });
        session.questionCount = 1;

        socket.emit('new_question', {
          text: firstQuestion,
          questionNumber: 1,
          sessionId,
        });
      }
    } catch (error) {
      console.error('[Socket] start_interview error:', error.message);
      let userMsg = 'Failed to start interview. Check your API key.';
      if (error.message.includes('429') || error.message.toLowerCase().includes('quota')) {
        userMsg = 'Gemini API quota reached. Please wait a minute or try again later.';
      } else if (error.message.includes('503') || error.message.toLowerCase().includes('capacity')) {
        userMsg = 'Gemini is currently overloaded. Please try again in 30 seconds.';
      }
      socket.emit('interview_error', { message: userMsg });
    }
  });

  // Student sends an answer
  socket.on('student_answer', async ({ sessionId, answer }) => {
    const session = sessions.get(sessionId);
    if (!session) {
      socket.emit('interview_error', { message: 'Session not found. Please refresh and start again.' });
      return;
    }

    try {
      // Add student answer to transcript
      session.transcript.push({ role: 'student', text: answer });

      socket.emit('interview_status', { status: 'thinking', message: 'AI is thinking...' });

      // Ask Gemini to continue
      const aiResponse = await continueInterview(
        session.completedTopics,
        session.transcript.slice(0, -1), // history before this answer
        answer
      );

      // Add AI response to transcript
      session.transcript.push({ role: 'ai', text: aiResponse });

      // Check if interview is complete
      if (aiResponse.toLowerCase().includes('generating your honest performance analysis')) {
        socket.emit('interview_complete', {
          sessionId,
          transcript: session.transcript,
          completedTopics: session.completedTopics,
        });
        sessions.delete(sessionId);
      } else {
        session.questionCount = Math.min(session.questionCount + 1, 4);
        socket.emit('new_question', {
          text: aiResponse,
          questionNumber: session.questionCount,
          sessionId,
        });
      }
    } catch (error) {
      console.error('[Socket] student_answer error:', error.message);
      let userMsg = 'AI response failed. Please try again.';
      if (error.message.includes('429') || error.message.toLowerCase().includes('quota')) {
        userMsg = 'Gemini API quota reached. Please wait a minute or try again later.';
      } else if (error.message.includes('503') || error.message.toLowerCase().includes('capacity')) {
        userMsg = 'Gemini is currently overloaded. Please try again in 30 seconds.';
      }
      socket.emit('interview_error', { message: userMsg });
    }
  });

  socket.on('disconnect', () => {
    // Session cleanup handled automatically when complete or left to expire in-memory
  });
};

module.exports = { registerInterviewSocket };
