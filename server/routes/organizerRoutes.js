const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getProfile,
  updateProfile,
  getDashboardStats,
  createJobFest,
  getJobFests,
  getJobFestById,
  updateJobFest,
  deleteJobFest,
  getCompanyApplications,
  updateCompanyApplicationStatus,
  getParticipatingCompanies,
  removeParticipatingCompany,
  getStudentRegistrations,
  getLiveQueueMonitor,
  getAnalytics
} = require('../controllers/organizerController');

// All organizer endpoints require login & organizer role
router.use(protect);
router.use(authorize('organizer'));

// Profile settings
router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

// Dashboard overview
router.get('/dashboard/stats', getDashboardStats);

// JobFests CRUD
router.route('/jobfests')
  .post(createJobFest)
  .get(getJobFests);

router.route('/jobfests/:id')
  .get(getJobFestById)
  .put(updateJobFest)
  .delete(deleteJobFest);

// Recruiters participation applications
router.get('/jobfests/:jobFestId/applications', getCompanyApplications);
router.put('/applications/:appId/status', updateCompanyApplicationStatus);

// Participating approved companies list
router.get('/jobfests/:jobFestId/companies', getParticipatingCompanies);
router.put('/applications/:appId/remove', removeParticipatingCompany);

// Registered students list
router.get('/jobfests/:jobFestId/students', getStudentRegistrations);

// Monitoring queues & analytics
router.get('/jobfests/:jobFestId/queue-monitor', getLiveQueueMonitor);
router.get('/jobfests/:jobFestId/analytics', getAnalytics);

module.exports = router;
