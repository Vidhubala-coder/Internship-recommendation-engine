const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  internshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    default: ''
  },
  missingSkills: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
