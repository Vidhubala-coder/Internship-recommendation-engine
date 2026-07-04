const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Please provide an overall rating (1-5)'],
    min: 1,
    max: 5
  },
  workCultureRating: {
    type: Number,
    required: [true, 'Please rate the work culture (1-5)'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please provide a review comment'],
    trim: true
  },
  experienceShare: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Review', ReviewSchema);
