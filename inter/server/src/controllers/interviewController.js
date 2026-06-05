const { v4: uuidv4 } = require('uuid');
const PracticeInterview = require('../models/PracticeInterview');
const Student = require('../models/Student');
const { evaluateInterview } = require('../services/geminiService');

// POST /api/interview/save
// Saves the completed session + evaluation to DB and syncs student tracker
const saveInterview = async (req, res) => {
  try {
    const { sessionId, studentId = 'guest', completedTopics, transcript } = req.body;

    // Phase 2: Generate evaluation
    const evaluation = await evaluateInterview(transcript, completedTopics);

    // Save or update the full practice interview document (idempotent)
    const interview = await PracticeInterview.findOneAndUpdate(
      { sessionId },
      { studentId, completedTopics, transcript, evaluation },
      { upsert: true, new: true }
    );

    // Sync student tracker (upsert by sessionId in guest mode)
    const trackingId = studentId !== 'guest' ? studentId : sessionId;
    let student = await Student.findOne({ sessionId: trackingId });

    if (!student) {
      student = new Student({ sessionId: trackingId });
    }

    // Push snapshot
    student.snapshots.push({ score: evaluation.finalScore, sessionId });

    // Update skillLevels map from strengths & weak concepts
    completedTopics.forEach(topic => {
      const isStrong = (evaluation.strengths || []).some(s => s.toLowerCase().includes(topic.toLowerCase()));
      const isWeak = (evaluation.weakConcepts || []).some(w => w.toLowerCase().includes(topic.toLowerCase()));
      const current = student.skillLevels.get(topic) || 50;
      if (isStrong) student.skillLevels.set(topic, Math.min(100, current + 15));
      else if (isWeak) student.skillLevels.set(topic, Math.max(0, current - 10));
    });

    student.updatedAt = new Date();
    await student.save();

    res.json({ success: true, evaluation, interviewId: interview._id });
  } catch (error) {
    console.error('Error saving interview:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/interview/history/:sessionId
const getHistory = async (req, res) => {
  try {
    const interviews = await PracticeInterview.find({ sessionId: req.params.sessionId })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/interview/student/:sessionId
const getStudentData = async (req, res) => {
  try {
    const student = await Student.findOne({ sessionId: req.params.sessionId });
    res.json({ success: true, student: student || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { saveInterview, getHistory, getStudentData };
