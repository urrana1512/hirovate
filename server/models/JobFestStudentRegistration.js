const mongoose = require('mongoose');

const jobFestStudentRegistrationSchema = new mongoose.Schema({
  jobFest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobFest',
    required: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  registrationDate: {
    type: Date,
    default: Date.now,
  },
  interestTags: [String],
  course: {
    type: String,
    required: true
  },
  graduationYear: {
    type: Number,
    required: true
  },
  cgpa: {
    type: Number,
    required: true
  },
  skills: [String]
}, { timestamps: true });

// Prevent a student from registering multiple times to the same JobFest
jobFestStudentRegistrationSchema.index({ jobFest: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('JobFestStudentRegistration', jobFestStudentRegistrationSchema);
