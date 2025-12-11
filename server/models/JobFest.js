const mongoose = require('mongoose');

const jobFestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: 'Multi-Industry'
  },
  coverBannerUrl: {
    type: String,
    default: ''
  },
  venueName: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  mode: {
    type: String,
    enum: ['In-person', 'Hybrid', 'Virtual'],
    default: 'In-person'
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  timeSlots: [{
    type: String // e.g., '09:00 AM - 01:00 PM', '02:00 PM - 06:00 PM'
  }],
  eligibility: {
    courses: [String],
    years: [Number],
    minCriteria: { type: String, default: '' } // e.g. CGPA/percentage requirements
  },
  capacity: {
    maxStudents: { type: Number, default: 500 },
    maxCompanies: { type: Number, default: 50 }
  },
  companySettings: {
    deadline: { type: Date },
    feeAmount: { type: Number, default: 0 },
    paymentTerms: { type: String, default: '' },
    offerings: [String] // e.g., ['booth space', 'interview rooms', 'catering']
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending Approval', 'Live', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  approvalNotes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('JobFest', jobFestSchema);
