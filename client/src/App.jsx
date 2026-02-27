import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AnimatePresence } from 'framer-motion';
import MainLayout from './layouts/MainLayout';
import PublicLayout from './layouts/PublicLayout';
import GuestGuard from './components/GuestGuard';
import AuthGuard from './components/AuthGuard';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import FAQs from './pages/public/FAQs';
import HowItWorks from './pages/public/HowItWorks';
import BrowseEvents from './pages/public/BrowseEvents';
import EventDetail from './pages/public/EventDetail';
import BrowseJobs from './pages/public/BrowseJobs';
import JobDetail from './pages/public/JobDetail';
import ForOrganizations from './pages/public/ForOrganizations';
import ForCompanies from './pages/public/ForCompanies';
import ForStudents from './pages/public/ForStudents';
import Pricing from './pages/public/Pricing';
import Testimonials from './pages/public/Testimonials';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOTP from './pages/auth/VerifyOTP';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student Panel Imports
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import ResumeBuilder from './pages/student/ResumeBuilder';
import ResumeAnalyzer from './pages/student/ResumeAnalyzer';
import CompanyListing from './pages/student/CompanyListing';
import CompanyDetails from './pages/student/CompanyDetails';
import Jobs from './pages/student/Jobs';
import Applications from './pages/student/Applications';
import Bookings from './pages/student/Bookings';
import AdmitCard from './pages/student/AdmitCard';
import Attendance from './pages/student/Attendance';
import Notifications from './pages/student/Notifications';
import Events from './pages/student/Events';
import Certificates from './pages/student/Certificates';
import Feedback from './pages/student/Feedback';
import Settings from './pages/student/Settings';
import HelpSupport from './pages/student/HelpSupport';
import StudentBrowseJobFests from './pages/student/BrowseJobFests';

// Recruiter Panel Imports
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CompanyProfileSetup from './pages/recruiter/CompanyProfileSetup';
import JobManagement from './pages/recruiter/JobManagement';
import ApplicantManagement from './pages/recruiter/ApplicantManagement';
import InterviewManagement from './pages/recruiter/InterviewManagement';
import ManageSlots from './pages/recruiter/ManageSlots';
import ShortlistedCandidates from './pages/recruiter/ShortlistedCandidates';
import RecruiterAttendance from './pages/recruiter/RecruiterAttendance';
import RecruiterNotifications from './pages/recruiter/RecruiterNotifications';
import ReportsAnalytics from './pages/recruiter/ReportsAnalytics';
import RecruiterEvents from './pages/recruiter/RecruiterEvents';
import RecruiterFeedback from './pages/recruiter/RecruiterFeedback';
import RecruiterSettings from './pages/recruiter/RecruiterSettings';
import RecruiterHelp from './pages/recruiter/RecruiterHelp';
import StudentLiveQueue from './pages/student/StudentLiveQueue';
import QueueDashboard from './pages/recruiter/QueueDashboard';
import RecruiterBrowseJobFests from './pages/recruiter/BrowseJobFests';

// Admin Panel Imports
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import RecruiterManagement from './pages/admin/RecruiterManagement';
import CompanyManagement from './pages/admin/CompanyManagement';
import AdminJobManagement from './pages/admin/JobManagement';
import ApplicationsManagement from './pages/admin/ApplicationsManagement';
import InterviewSlotManagement from './pages/admin/InterviewSlotManagement';
import AttendanceManagement from './pages/admin/AttendanceManagement';
import EventsManagement from './pages/admin/EventsManagement';
import NotificationsManagement from './pages/admin/NotificationsManagement';
import FeedbackManagement from './pages/admin/FeedbackManagement';
import AdminReportsAnalytics from './pages/admin/ReportsAnalytics';
import SystemSettings from './pages/admin/SystemSettings';
import ActivityLogs from './pages/admin/ActivityLogs';
import AdminHelpSupport from './pages/admin/HelpSupport';
import OrganizerManagement from './pages/admin/OrganizerManagement';
import JobFestApprovals from './pages/admin/JobFestApprovals';

// Organizer Panel Imports
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import MyJobFests from './pages/organizer/MyJobFests';
import OrganizerProfileSettings from './pages/organizer/OrganizerProfileSettings';

function App() {
  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public Routes wrapped in PublicLayout */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faqs" element={<FAQs />} />
            <Route path="how-it-works" element={<HowItWorks />} />
