const mongoose = require('mongoose');

const ExperienceSchema = new mongoose.Schema({
  title: String,
  company: String,
  duration: String,
  description: String
});

const EducationSchema = new mongoose.Schema({
  institution: String,
  degree: String,
  fieldOfStudy: String,
  gradYear: String
});

const StudentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true
  },
  cgpa: {
    type: Number,
    min: [0, 'CGPA cannot be negative'],
    max: [10, 'CGPA cannot exceed 10'],
    default: 0.0
  },
  skills: {
    type: [String],
    default: []
  },
  interests: {
    type: [String],
    default: []
  },
  experience: [ExperienceSchema],
  education: [EducationSchema],
  location: {
    type: String,
    default: ''
  },
  resumeUrl: {
    type: String,
    default: ''
  },
  preferredDomain: {
    type: String,
    default: ''
  },
  savedInternships: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship'
  }],
  profileCompletion: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Student', StudentSchema);
