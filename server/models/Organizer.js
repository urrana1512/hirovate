const mongoose = require('mongoose');

const organizerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  orgName: {
    type: String,
    required: true,
  },
  orgType: {
    type: String,
    enum: [
      'College / University',
      'Coaching Institute / Training Academy',
      'Skill Development Center',
      'Alumni Association',
      'Corporate HR Consultancy',
      'Government Employment Body',
      'Industry Association / Chamber of Commerce',
      'Other'
    ],
    default: 'College / University'
  },
  yearEstablished: {
    type: Number
  },
  website: {
    type: String
  },
  logoUrl: {
    type: String,
    default: ''
  },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
  registrationNumber: {
    type: String
  },
  verificationDocUrl: {
    type: String,
    default: ''
  },
  description: {
    type: String
  },
  representative: {
    fullName: { type: String, default: '' },
    designation: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    idProofUrl: { type: String, default: '' }
  },
  intent: {
    why: { type: String, default: '' },
    organizedBefore: { type: Boolean, default: false },
    pastExperience: { type: String, default: '' },
    expectedStudents: { type: Number, default: 0 },
    expectedCompanies: { type: Number, default: 0 }
  },
  teamMembers: [{
    name: { type: String },
    email: { type: String },
    role: { type: String, enum: ['Event Manager', 'Coordinator', 'Viewer'], default: 'Coordinator' }
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'more_info'],
    default: 'pending'
  },
  moreInfoNote: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Organizer', organizerSchema);
