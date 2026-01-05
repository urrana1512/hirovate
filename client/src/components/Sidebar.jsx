import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHome,
  FiUser,
  FiBriefcase,
  FiCalendar,
  FiCheckSquare,
  FiPieChart,
  FiUsers,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
  FiLogOut,
  FiFileText,
  FiTrendingUp,
  FiLayers,
  FiBell,
  FiBookmark,
  FiAward,
  FiMessageSquare,
  FiHelpCircle,
  FiSliders,
  FiUserCheck,
  FiActivity
} from 'react-icons/fi';

const Sidebar = ({ collapsed, toggleSidebar, mobileOpen, onNavigate, role = 'student' }) => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const organizerStatus = localStorage.getItem('organizerStatus') || 'pending';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('organizerStatus');
    window.location.href = '/login';
  };

  const studentGroups = [
    {
      label: 'Workspace',
      items: [
        { path: '/student/dashboard', name: 'Dashboard', icon: <FiHome /> },
        { path: '/student/jobfests', name: 'JobFest Drives', icon: <FiCalendar /> },
        { path: '/student/queue', name: 'Live Interview Queue', icon: <FiActivity /> }
      ]
    },
    {
      label: 'Career & Tools',
      items: [
        { path: '/student/profile', name: 'Profile', icon: <FiUser /> },
        { path: '/student/resume-builder', name: 'Resume Builder', icon: <FiFileText /> },
        { path: '/student/resume-analyzer', name: 'Resume Analyzer', icon: <FiTrendingUp /> },
        { path: '/student/certificates', name: 'Certificates', icon: <FiAward /> }
      ]
    },
    {
      label: 'Placements',
      items: [
        { path: '/student/companies', name: 'Companies', icon: <FiBriefcase /> },
        { path: '/student/jobs', name: 'Job Openings', icon: <FiBriefcase /> },
        { path: '/student/applications', name: 'Applications', icon: <FiLayers /> },
        { path: '/student/attendance', name: 'Attendance', icon: <FiCheckSquare /> },
        { path: '/student/events', name: 'Events', icon: <FiBookmark /> }
      ]
    },
    {
      label: 'Account',
      items: [
        { path: '/student/notifications', name: 'Notifications', icon: <FiBell /> },
        { path: '/student/feedback', name: 'Feedback', icon: <FiMessageSquare /> },
        { path: '/student/settings', name: 'Settings', icon: <FiSettings /> },
        { path: '/student/help', name: 'Help & Support', icon: <FiHelpCircle /> }
      ]
    }
  ];

  const recruiterGroups = [
    {
      label: 'Hiring Hub',
      items: [
        { path: '/recruiter/dashboard', name: 'Company Hub', icon: <FiHome /> },
        { path: '/recruiter/jobfests', name: 'JobFest Drives', icon: <FiCalendar /> },
        { path: '/recruiter/queue', name: 'Live Drive Queue', icon: <FiActivity /> }
      ]
    },
    {
      label: 'Talent Pipeline',
      items: [
        { path: '/recruiter/profile', name: 'Company Profile', icon: <FiUser /> },
        { path: '/recruiter/jobs', name: 'Job Openings', icon: <FiBriefcase /> },
        { path: '/recruiter/applicants', name: 'My Candidates', icon: <FiUsers /> },
        { path: '/recruiter/interviews', name: 'Interview Panel', icon: <FiSliders /> },
        { path: '/recruiter/shortlisted', name: 'Shortlisted Pool', icon: <FiAward /> }
      ]
    },
    {
      label: 'Drive Operations',
      items: [
        { path: '/recruiter/attendance', name: 'Drive Attendance', icon: <FiUserCheck /> },
        { path: '/recruiter/events', name: 'Placement Events', icon: <FiBookmark /> },
        { path: '/recruiter/reports', name: 'Hiring Reports', icon: <FiPieChart /> }
      ]
    },
    {
      label: 'Preferences',
      items: [
        { path: '/recruiter/notifications', name: 'Hiring Alerts', icon: <FiBell /> },
        { path: '/recruiter/feedback', name: 'Feedback Reports', icon: <FiMessageSquare /> },
        { path: '/recruiter/settings', name: 'Preferences', icon: <FiSettings /> },
        { path: '/recruiter/help', name: 'Get Help', icon: <FiHelpCircle /> }
      ]
    }
  ];

  const adminGroups = [
    {
      label: 'Control Center',
      items: [
        { path: '/admin/dashboard', name: 'Overview Control', icon: <FiPieChart /> },
        { path: '/admin/organizers', name: 'Host Organizations', icon: <FiBriefcase /> },
        { path: '/admin/jobfests', name: 'JobFest Approvals', icon: <FiCalendar /> }
      ]
    },
    {
      label: 'Entities & ATS',
      items: [
        { path: '/admin/students', name: 'Students Desk', icon: <FiUsers /> },
        { path: '/admin/recruiters', name: 'Recruiters Desk', icon: <FiUsers /> },
        { path: '/admin/companies', name: 'Company Listings', icon: <FiBriefcase /> },
        { path: '/admin/jobs', name: 'Posted Vacancies', icon: <FiLayers /> },
        { path: '/admin/applications', name: 'Central ATS', icon: <FiSliders /> }
      ]
    },
    {
      label: 'Monitoring',
      items: [
        { path: '/admin/attendance', name: 'Check-in Monitor', icon: <FiUserCheck /> },
        { path: '/admin/events', name: 'Placement Drives', icon: <FiBookmark /> },
        { path: '/admin/reports', name: 'Placements Yield', icon: <FiTrendingUp /> },
        { path: '/admin/logs', name: 'Activity Log', icon: <FiActivity /> }
      ]
    },
