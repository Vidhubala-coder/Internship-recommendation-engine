const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: [true, 'Please provide the company name'],
    trim: true
  },
  website: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    required: [true, 'Please provide company location']
  },
  industry: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  isApproved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Company', CompanySchema);
