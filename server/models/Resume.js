const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  parsedSkills: {
    type: [String],
    default: []
  },
  parsedEducation: {
    type: [Object],
    default: []
  },
  parsedExperience: {
    type: [Object],
    default: []
  },
  atsScore: {
    type: Number,
    default: 0
  },
  suggestions: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', ResumeSchema);
