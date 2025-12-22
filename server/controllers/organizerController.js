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
      action: 'JOBFEST_DELETE',
      details: `Deleted JobFest "${jf.title}"`
    });

    res.status(200).json({ success: true, message: 'JobFest deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==========================================
// 🏢 COMPANY APPLICATIONS MANAGEMENT
// ==========================================

exports.getCompanyApplications = async (req, res) => {
  try {
    // Make sure jobFest belongs to organizer
    const jf = await JobFest.findOne({ _id: req.params.jobFestId, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    const applications = await JobFestCompanyApplication.find({ jobFest: req.params.jobFestId })
      .populate('company')
      .populate('recruiter', 'name email phone');

    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateCompanyApplicationStatus = async (req, res) => {
  try {
    const app = await JobFestCompanyApplication.findById(req.params.appId)
      .populate('jobFest')
      .populate('company');
    if (!app) {
      return res.status(404).json({ message: 'Company application not found' });
    }

    // Verify ownership of the JobFest
    if (app.jobFest.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized action' });
    }

    const { status, rejectionReason } = req.body;
    app.status = status;
    if (status === 'rejected') {
      app.rejectionReason = rejectionReason || 'Does not match event requirements';
    }

    await app.save();

    // Create a notification for the recruiter
    await Notification.create({
      user: app.recruiter,
      title: status === 'approved' ? 'JobFest Application Approved!' : 'JobFest Application Declined',
      message: status === 'approved' 
        ? `Your application for "${app.jobFest.title}" has been approved! You can now participate and schedule queues.`
        : `Your application for "${app.jobFest.title}" was rejected. Reason: ${app.rejectionReason}`,
      type: status === 'approved' ? 'success' : 'error',
      jobFestId: app.jobFest._id
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'JOBFEST_COMPANY_APP_STATUS',
      details: `Set company application for ${app.company.companyName} to ${status}`
    });

    res.status(200).json({ success: true, data: app });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==========================================
// 🏢 PARTICIPATING COMPANIES LIST
// ==========================================

exports.getParticipatingCompanies = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.jobFestId, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    const approvedApps = await JobFestCompanyApplication.find({
      jobFest: req.params.jobFestId,
      status: 'approved'
    }).populate('company');

    // Enrich with queue status if available
    const enriched = await Promise.all(approvedApps.map(async app => {
      const activeQueues = await InterviewQueue.find({
        company: app.company._id,
        jobFestId: req.params.jobFestId
      });
      
      let queueStatus = 'Not Started';
      if (activeQueues.some(q => q.queueStatus === 'active')) {
        queueStatus = 'In Progress';
      } else if (activeQueues.length > 0 && activeQueues.every(q => q.queueStatus === 'completed')) {
        queueStatus = 'Completed';
      }

      return {
        ...app.toObject(),
        queueStatus
      };
    }));

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.removeParticipatingCompany = async (req, res) => {
  try {
    const app = await JobFestCompanyApplication.findById(req.params.appId).populate('jobFest').populate('company');
    if (!app) {
      return res.status(404).json({ message: 'Company application not found' });
    }

    if (app.jobFest.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { reason } = req.body;
    app.status = 'rejected';
    app.rejectionReason = reason || 'Removed by Organizer';
    await app.save();

    await Notification.create({
      user: app.recruiter,
      title: 'Removed from JobFest',
      message: `You have been removed from "${app.jobFest.title}". Reason: ${app.rejectionReason}`,
      type: 'warning',
      jobFestId: app.jobFest._id
    });

    res.status(200).json({ success: true, message: 'Company removed from JobFest successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==========================================
// 👨‍🎓 STUDENT REGISTRATIONS
// ==========================================

exports.getStudentRegistrations = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.jobFestId, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    const registrations = await JobFestStudentRegistration.find({ jobFest: req.params.jobFestId })
      .populate('student', '-password');

    const enriched = await Promise.all(registrations.map(async reg => {
      const profile = await StudentProfile.findOne({ user: reg.student._id });
      // Calculate applications count for this student scoped under this JobFest
      const appliedCount = await Application.countDocuments({
        student: reg.student._id,
        jobFestId: req.params.jobFestId
      });

      return {
        ...reg.toObject(),
        profile,
        appliedCount
      };
    }));

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==========================================
// 📊 LIVE QUEUE MONITOR & ANALYTICS
// ==========================================

exports.getLiveQueueMonitor = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.jobFestId, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    // Find all active queues for this JobFest
    const queues = await InterviewQueue.find({ jobFestId: req.params.jobFestId })
      .populate('company', 'companyName logoUrl')
      .populate('job', 'title')
      .populate({
        path: 'currentCandidate',
        populate: { path: 'student', select: 'name email phone' }
      });

    const queueDetails = await Promise.all(queues.map(async q => {
      const waitCount = await QueueParticipant.countDocuments({ queue: q._id, interviewStatus: 'waiting' });
      const completedCount = await QueueParticipant.countDocuments({ queue: q._id, interviewStatus: 'completed' });
      const absentCount = await QueueParticipant.countDocuments({ queue: q._id, interviewStatus: 'absent' });

      return {
        queueId: q._id,
        companyName: q.company?.companyName,
        logoUrl: q.company?.logoUrl,
        jobTitle: q.job?.title,
        status: q.queueStatus,
        venue: q.venue,
        currentCandidate: q.currentCandidate ? {
          name: q.currentCandidate.student?.name,
          email: q.currentCandidate.student?.email,
          position: q.currentCandidate.queuePosition
        } : null,
        remainingCount: waitCount,
        completedCount,
        absentCount,
        estimatedWaitTime: q.estimatedWaitTime
      };
    }));

    res.status(200).json({ success: true, data: queueDetails });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const jf = await JobFest.findOne({ _id: req.params.jobFestId, organizer: req.user.id });
    if (!jf) {
      return res.status(404).json({ message: 'JobFest not found' });
    }

    // 1. Registrations over time (last 7 days counts)
    const registrations = await JobFestStudentRegistration.find({ jobFest: req.params.jobFestId });
    const regDates = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      regDates[dateStr] = 0;
    }

    registrations.forEach(r => {
      const dateStr = new Date(r.registrationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (regDates[dateStr] !== undefined) {
        regDates[dateStr]++;
      }
    });

    const registrationTrend = Object.keys(regDates).map(date => ({
      date,
      count: regDates[date]
    }));

    // 2. Company participation breakdown by industry
    const companyApps = await JobFestCompanyApplication.find({
      jobFest: req.params.jobFestId,
      status: 'approved'
    }).populate('company');

    const industries = {};
    companyApps.forEach(app => {
      const ind = app.company?.industry || 'Other';
      industries[ind] = (industries[ind] || 0) + 1;
    });

    const industryMix = Object.keys(industries).map(ind => ({
      name: ind,
      value: industries[ind]
    }));

    // 3. Applications vs Selections ratio
    const totalApps = await Application.countDocuments({ jobFestId: req.params.jobFestId });
    const selections = await Application.countDocuments({ jobFestId: req.params.jobFestId, status: 'selected' });
    const rejections = await Application.countDocuments({ jobFestId: req.params.jobFestId, status: 'rejected' });
    const scheduled = await Application.countDocuments({ jobFestId: req.params.jobFestId, status: 'interview_scheduled' });

    res.status(200).json({
      success: true,
      data: {
        registrationTrend,
        industryMix,
        recruitmentStats: {
          totalApps,
          selections,
          rejections,
          scheduled
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
