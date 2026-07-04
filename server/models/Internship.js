const mongoose = require('mongoose');

const InternshipSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide an internship title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide an internship description']
  },
  skillsRequired: {
    type: [String],
    required: [true, 'Please provide the required skills']
  },
  location: {
    type: String,
    required: [true, 'Please provide a location']
  },
  type: {
    type: String,
    enum: ['remote', 'hybrid', 'on-site'],
    default: 'remote'
  },
  duration: {
    type: String,
    default: '3 Months'
  },
  stipend: {
    type: String,
    default: 'Unpaid'
  },
  cgpaCutoff: {
    type: Number,
    default: 0.0
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Internship', InternshipSchema);
