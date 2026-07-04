const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  internshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  status: {
    type: String,
    enum: ['applied', 'reviewing', 'shortlisted', 'interview scheduled', 'accepted', 'rejected', 'selected'],
    default: 'applied'
  },
  matchPercentage: {
    type: Number,
    default: 0
  },
  resumeUrl: {
    type: String,
    default: ''
  },
  appliedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Application', ApplicationSchema);
