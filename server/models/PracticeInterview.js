const mongoose = require('mongoose');

const transcriptEntrySchema = new mongoose.Schema({
  role: { type: String, enum: ['ai', 'student'], required: true },
  text: { type: String, required: true },
}, { _id: false });

const evaluationSchema = new mongoose.Schema({
  finalScore: { type: Number, default: 0 },
  status: { type: String, enum: ['Passed', 'Needs Retake'], default: 'Needs Retake' },
  technicalAccuracy: { type: Number, default: 0 },
  communicationScore: { type: Number, default: 0 },
  contextRelevance: { type: Number, default: 0 },
  weakConcepts: [String],
  strengths: [String],
  aiCoachAdvice: { type: String, default: '' },
}, { _id: false });

const practiceInterviewSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  completedTopics: [String],
  transcript: [transcriptEntrySchema],
  evaluation: evaluationSchema,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('PracticeInterview', practiceInterviewSchema);
