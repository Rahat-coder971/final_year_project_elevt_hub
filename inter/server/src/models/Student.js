const mongoose = require('mongoose');

const snapshotSchema = new mongoose.Schema({
  score: Number,
  date: { type: Date, default: Date.now },
  sessionId: String,
}, { _id: false });

const studentSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  name: { type: String, default: 'Student' },
  snapshots: [snapshotSchema],
  skillLevels: {
    type: Map,
    of: Number,
    default: {},
  },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Student', studentSchema);
