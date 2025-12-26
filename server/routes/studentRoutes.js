const express = require('express');
const router = express.Router();
const { 
  getDashboard, 
  getProfile, 
  updateProfile, 
  getNotifications,
  markNotificationRead,
  getApplications,
  applyForCompany,
  getEvents,
  registerForEvent,
  changePassword,
  analyzeResume,
  getActiveJobs,
  browseJobFests,
  registerForJobFest,
  getMyRegisteredJobFests,
  getJobFestCompanies,
  getJobFestRegistration,
  getJobFestJobs,
  getPublicBrowseJobFests,
  getPublicActiveJobs,
  getPublicJobFestDetail,
  getPublicJobDetail,
  getPublicJobFestCompanies
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public endpoints (No auth token required)
router.get('/jobfests/public-browse', getPublicBrowseJobFests);
router.get('/jobs/public-active', getPublicActiveJobs);
router.get('/jobfests/public/:id', getPublicJobFestDetail);
router.get('/jobs/public/:id', getPublicJobDetail);
router.get('/jobfests/public/:id/companies', getPublicJobFestCompanies);

router.use(protect);

// Student routes
router.get('/dashboard', authorize('student'), getDashboard);
router.get('/profile', authorize('student'), getProfile);
router.put('/profile', authorize('student'), updateProfile);

router.get('/jobs', authorize('student'), getActiveJobs);
router.get('/applications', authorize('student'), getApplications);
router.post('/applications', authorize('student'), applyForCompany);

router.get('/events', authorize('student'), getEvents);
router.post('/events/:id/register', authorize('student'), registerForEvent);

router.post('/resume-analyze', authorize('student'), analyzeResume);
router.put('/change-password', changePassword);

// Notifications
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

// JobFest routes (Student)
router.get('/jobfests/browse', authorize('student'), browseJobFests);
router.post('/jobfests/:id/register', authorize('student'), registerForJobFest);
router.get('/jobfests/registrations', authorize('student'), getMyRegisteredJobFests);
router.get('/jobfests/:id/companies', authorize('student'), getJobFestCompanies);
router.get('/jobfests/:id/registration', authorize('student'), getJobFestRegistration);
router.get('/jobfests/:id/jobs', authorize('student'), getJobFestJobs);

module.exports = router;
