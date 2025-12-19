const Organizer = require('../models/Organizer');
const JobFest = require('../models/JobFest');
const JobFestCompanyApplication = require('../models/JobFestCompanyApplication');
const JobFestStudentRegistration = require('../models/JobFestStudentRegistration');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const InterviewQueue = require('../models/InterviewQueue');
const QueueParticipant = require('../models/QueueParticipant');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get organizer profile
// @route   GET /api/organizer/profile
// @access  Private/Organizer
exports.getProfile = async (req, res) => {
  try {
    const profile = await Organizer.findOne({ user: req.user.id }).populate('user', 'name email phone isVerified status');
    if (!profile) {
      return res.status(404).json({ message: 'Organizer profile not found' });
    }
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update organizer profile (Profile Wizard & Settings)
// @route   PUT /api/organizer/profile
// @access  Private/Organizer
exports.updateProfile = async (req, res) => {
  try {
    let profile = await Organizer.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: 'Organizer profile not found' });
    }

    // Keep track of old status to know if we need to log / notify
    const originalStatus = profile.status;

    // Update fields
    const {
      orgName, orgType, yearEstablished, website, logoUrl, address,
      registrationNumber, verificationDocUrl, description,
      representative, intent, teamMembers
    } = req.body;

    if (orgName) profile.orgName = orgName;
    if (orgType) profile.orgType = orgType;
    if (yearEstablished !== undefined) profile.yearEstablished = yearEstablished;
    if (website !== undefined) profile.website = website;
    if (logoUrl !== undefined) profile.logoUrl = logoUrl;
    if (address) profile.address = address;
    if (registrationNumber !== undefined) profile.registrationNumber = registrationNumber;
    if (verificationDocUrl !== undefined) profile.verificationDocUrl = verificationDocUrl;
    if (description !== undefined) profile.description = description;
    if (representative) profile.representative = representative;
    if (intent) profile.intent = intent;
    if (teamMembers) profile.teamMembers = teamMembers;

    // If profile was incomplete, set to pending so admin reviews it
    if (originalStatus === 'more_info') {
      profile.status = 'pending';
    }

    await profile.save();

    // Log action
    await ActivityLog.create({
      user: req.user.id,
      action: 'ORGANIZER_PROFILE_UPDATE',
      details: `Updated organizer profile for ${profile.orgName}`
    });

    res.status(200).json({ success: true, message: 'Profile updated successfully', data: profile });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get organizer dashboard statistics
// @route   GET /api/organizer/dashboard/stats
// @access  Private/Organizer
exports.getDashboardStats = async (req, res) => {
  try {
    const myJobFests = await JobFest.find({ organizer: req.user.id });
    const jobFestIds = myJobFests.map(jf => jf._id);

    const activeJobFests = myJobFests.filter(jf => jf.status === 'Live').length;
    const totalCompanies = await JobFestCompanyApplication.countDocuments({
      jobFest: { $in: jobFestIds },
      status: 'approved'
    });
    const totalStudents = await JobFestStudentRegistration.countDocuments({
      jobFest: { $in: jobFestIds }
    });

    // Count upcoming interviews today (from Application model scoped under these JobFests)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const upcomingInterviewsCount = await Application.countDocuments({
      jobFestId: { $in: jobFestIds },
      status: 'interview_scheduled',
      updatedAt: { $gte: startOfToday, $lte: endOfToday }
    });

    // Recent activity feed:
    // 1. Company applications to our JobFests
    // 2. Student registrations to our JobFests
    const companyApps = await JobFestCompanyApplication.find({ jobFest: { $in: jobFestIds } })
      .populate('company', 'companyName logoUrl')
      .populate('jobFest', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    const studentRegs = await JobFestStudentRegistration.find({ jobFest: { $in: jobFestIds } })
      .populate('student', 'name email')
      .populate('jobFest', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    const activities = [];
    companyApps.forEach(app => {
      activities.push({
        id: app._id,
        type: 'company_apply',
        title: 'Company Applied',
        message: `"${app.company?.companyName}" applied to participate in "${app.jobFest?.title}"`,
        time: app.createdAt
      });
    });
    studentRegs.forEach(reg => {
      activities.push({
        id: reg._id,
        type: 'student_register',
        title: 'Student Registered',
        message: `"${reg.student?.name}" registered for "${reg.jobFest?.title}"`,
        time: reg.createdAt
      });
    });

    // Sort recent activities by time descending
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    res.status(200).json({
      success: true,
      data: {
        activeJobFests,
        totalCompanies,
        totalStudents,
        upcomingInterviewsCount,
        activities: activities.slice(0, 10)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==========================================
// 🏢 JOBFEST EVENT CRUD
// ==========================================

exports.createJobFest = async (req, res) => {
  try {
    // Check if organizer profile is approved by Admin before allowing event creation
    const profile = await Organizer.findOne({ user: req.user.id });
    if (!profile || profile.status !== 'approved') {
      return res.status(403).json({ message: 'Your organization profile must be approved by Super Admin before you can create JobFests.' });
    }

    const jobFestData = {
      ...req.body,
      organizer: req.user.id,
      status: req.body.status || 'Draft'
    };

    const jobFest = await JobFest.create(jobFestData);

    await ActivityLog.create({
      user: req.user.id,
      action: 'JOBFEST_CREATE',
      details: `Created JobFest: "${jobFest.title}" (Status: ${jobFest.status})`
    });

    res.status(201).json({ success: true, data: jobFest });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getJobFests = async (req, res) => {
  try {
    const list = await JobFest.find({ organizer: req.user.id }).sort({ createdAt: -1 });

    // Enrich with count of companies and students
    const enriched = await Promise.all(list.map(async jf => {
      const companiesCount = await JobFestCompanyApplication.countDocuments({ jobFest: jf._id, status: 'approved' });
      const studentsCount = await JobFestStudentRegistration.countDocuments({ jobFest: jf._id });
      return {
        ...jf.toObject(),
        companiesCount,
        studentsCount
      };
    }));

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getJobFestById = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found or unauthorized' });
    }
    res.status(200).json({ success: true, data: jf });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateJobFest = async (req, res) => {
  try {
    let jf = await JobFest.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    // Check if organizer profile is approved by Admin before allowing event submission for approval
    if (req.body.status === 'Pending Approval') {
      const profile = await Organizer.findOne({ user: req.user.id });
      if (!profile || profile.status !== 'approved') {
        return res.status(403).json({ message: 'Your organization profile must be approved by Super Admin before you can submit JobFests for approval.' });
      }
    }

    // Limit modifications depending on status
    if (jf.status === 'Live' && req.body.status && req.body.status !== 'Live' && req.body.status !== 'Completed' && req.body.status !== 'Cancelled') {
      return res.status(400).json({ message: 'Cannot set a Live JobFest back to Draft or Pending Approval' });
    }

    const {
      title, description, category, coverBannerUrl, venueName, address, city, state,
      mode, startDate, endDate, timeSlots, eligibility, capacity, companySettings, status
    } = req.body;

    if (title) jf.title = title;
    if (description) jf.description = description;
    if (category) jf.category = category;
    if (coverBannerUrl !== undefined) jf.coverBannerUrl = coverBannerUrl;
    if (venueName) jf.venueName = venueName;
    if (address) jf.address = address;
    if (city) jf.city = city;
    if (state) jf.state = state;
    if (mode) jf.mode = mode;
    if (startDate) jf.startDate = startDate;
    if (endDate) jf.endDate = endDate;
    if (timeSlots) jf.timeSlots = timeSlots;
    if (eligibility) jf.eligibility = eligibility;
    if (capacity) jf.capacity = capacity;
    if (companySettings) jf.companySettings = companySettings;
    if (status) jf.status = status;

    await jf.save();

    await ActivityLog.create({
      user: req.user.id,
      action: 'JOBFEST_UPDATE',
      details: `Updated JobFest "${jf.title}" status to "${jf.status}"`
    });

    res.status(200).json({ success: true, data: jf });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteJobFest = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    if (jf.status !== 'Draft' && jf.status !== 'Pending Approval') {
      return res.status(400).json({ message: 'Only Draft or Pending Approval JobFests can be deleted' });
    }

    await JobFest.deleteOne({ _id: req.params.id });

    // Remove any applicant records too
    await JobFestCompanyApplication.deleteMany({ jobFest: req.params.id });
    await JobFestStudentRegistration.deleteMany({ jobFest: req.params.id });

    await ActivityLog.create({
      user: req.user.id,
