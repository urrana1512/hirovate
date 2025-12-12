const mongoose = require('mongoose');

const jobFestCompanyApplicationSchema = new mongoose.Schema({
  jobFest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobFest',
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CompanyProfile',
    required: true,
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rolesOffered: [{
    title: { type: String, required: true },
    package: { type: String, default: '' },
    vacancies: { type: Number, default: 1 },
    skills: [String]
  }],
  reason: {
    type: String,
    required: true,
  },
  verificationDocsUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'more_info'],
    default: 'pending'
  },
  rejectionReason: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Prevent a recruiter/company from applying multiple times to the same JobFest
jobFestCompanyApplicationSchema.index({ jobFest: 1, company: 1 }, { unique: true });

module.exports = mongoose.model('JobFestCompanyApplication', jobFestCompanyApplicationSchema);
