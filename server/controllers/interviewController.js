const PracticeInterview = require('../models/PracticeInterview');
const Student = require('../models/Student');
const { evaluateInterview } = require('../services/geminiService');

// POST /api/interview/save
const saveInterview = async (req, res) => {
  try {
    const { sessionId, completedTopics, transcript } = req.body;
    const studentUserId = req.user.id;

    if (!sessionId || !completedTopics || !transcript) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // 1. Generate AI Evaluation
    console.log(`[InterviewController] Evaluating practice session ${sessionId} for user ${studentUserId}`);
    const evaluation = await evaluateInterview(transcript, completedTopics);

    // 2. Save Practice Interview document
    const interview = await PracticeInterview.findOneAndUpdate(
      { sessionId },
      { studentId: studentUserId, completedTopics, transcript, evaluation },
      { upsert: true, new: true }
    );

    // 3. Update Student Metrics
    let student = await Student.findOne({ user: studentUserId });
    if (!student) {
      student = new Student({ user: studentUserId });
    }

    student.completedInterviews = (student.completedInterviews || 0) + 1;

    // Initialize skillLevels map if missing
    if (!student.skillLevels) {
      student.skillLevels = new Map();
    }

    // Process strengths and weak concepts to update skill levels & weak topics
    completedTopics.forEach(topic => {
      const isStrong = (evaluation.strengths || []).some(s => s.toLowerCase().includes(topic.toLowerCase()));
      const isWeak = (evaluation.weakConcepts || []).some(w => w.toLowerCase().includes(topic.toLowerCase()));
      
      const current = student.skillLevels.get(topic) || 50;
      if (isStrong) {
        student.skillLevels.set(topic, Math.min(100, current + 15));
      } else if (isWeak) {
        student.skillLevels.set(topic, Math.max(0, current - 10));

        // Add to student's weakTopics array for Mistake Bank / attention flags
        const existingWeakness = student.weakTopics.find(t => t.topic.toLowerCase() === topic.toLowerCase());
        if (existingWeakness) {
          existingWeakness.missedQuestionsCount += 1;
          existingWeakness.lastMissed = new Date();
          existingWeakness.source = 'ai';
        } else {
          student.weakTopics.push({
            topic: topic,
            missedQuestionsCount: 1,
            lastMissed: new Date(),
            source: 'ai'
          });
        }
      }
    });

    // Update AI Coach Insight
    student.dailyInsight = {
      text: evaluation.aiCoachAdvice,
      date: new Date()
    };

    // Save a growth trajectory snapshot
    student.snapshots.push({
      date: new Date(),
      progress: student.roadmapProgress || 0,
      skillLevels: student.skillLevels
    });

    await student.save();
    console.log(`[InterviewController] Successfully synced practice results for student ${studentUserId}`);

    res.json({ success: true, evaluation, interviewId: interview._id });
  } catch (error) {
    console.error('Error saving practice interview:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/interview/history
const getHistory = async (req, res) => {
  try {
    const studentUserId = req.user.id;
    const interviews = await PracticeInterview.find({ studentId: studentUserId })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, interviews });
  } catch (error) {
    console.error('Error fetching interview history:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { saveInterview, getHistory };
