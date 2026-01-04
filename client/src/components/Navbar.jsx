import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiSearch, FiMenu, FiChevronRight, FiUser, FiSettings, FiLogOut } from 'react-icons/fi';
import api from '../services/api';
import ThemeToggle from './common/ThemeToggle';
import NotificationPanel from './common/NotificationPanel';

const ROUTE_TITLES = {
  dashboard: 'Dashboard',
  jobfests: 'JobFest Drives',
  queue: 'Live Interview Queue',
  profile: 'Profile',
  'resume-builder': 'Resume Builder',
  'resume-analyzer': 'Resume Analyzer',
  companies: 'Companies',
  jobs: 'Job Openings',
  applications: 'Applications',
  'admit-card': 'Admit Card',
  attendance: 'Attendance',
  notifications: 'Notifications',
  events: 'Events',
  certificates: 'Certificates',
  feedback: 'Feedback',
  settings: 'Settings',
  help: 'Help & Support',
  applicants: 'My Candidates',
  interviews: 'Interview Panel',
  shortlisted: 'Shortlisted Pool',
  reports: 'Analytics & Reports',
  organizers: 'Host Organizations',
  students: 'Students Desk',
  recruiters: 'Recruiters Desk',
  logs: 'Activity Log'
};

const Navbar = ({ toggleMobileSidebar, role = 'student' }) => {
  const [profileImg, setProfileImg] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchProfileImg = async () => {
      try {
        if (user.role === 'student') {
          const res = await api.get('/student/profile');
          if (res.data.data?.profileImageUrl) setProfileImg(res.data.data.profileImageUrl);
        } else if (user.role === 'recruiter' || user.role === 'company') {
          const res = await api.get('/recruiter/profile');
          if (res.data.data?.logoUrl) setProfileImg(res.data.data.logoUrl);
        } else if (user.role === 'organizer') {
          const res = await api.get('/organizer/profile');
          if (res.data.data?.logoUrl) setProfileImg(res.data.data.logoUrl);
        }
      } catch {
        // Fallback gracefully to UI Avatars
      }
    };
    if (user.role) fetchProfileImg();
  }, [user.role]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const segments = location.pathname.split('/').filter(Boolean);
  const rolePrefix = segments[0] || 'student';
  const pageSlug = segments[1] || 'dashboard';
  const pageTitle = ROUTE_TITLES[pageSlug] || pageSlug.replace(/-/g, ' ');

  const roleDisplay =
    role === 'admin' ? 'Admin' : role === 'company' ? 'Recruiter' : role === 'organizer' ? 'Organizer' : 'Student';

  const profilePath =
    role === 'admin'
      ? '/admin/settings'
      : role === 'company'
        ? '/recruiter/profile'
        : role === 'organizer'
          ? '/organizer/settings'
          : '/student/profile';

  const settingsPath =
    role === 'admin'
      ? '/admin/settings'
      : role === 'company'
        ? '/recruiter/settings'
        : role === 'organizer'
          ? '/organizer/settings'
          : '/student/settings';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('jobfest') || q.includes('drive')) navigate(`/${rolePrefix}/jobfests`);
    else if (q.includes('queue')) navigate(`/${rolePrefix}/queue`);
    else if (q.includes('job')) navigate(`/${rolePrefix}/jobs`);
    else if (q.includes('notif')) navigate(`/${rolePrefix}/notifications`);
    else if (q.includes('setting')) navigate(settingsPath);
    else navigate(`/${rolePrefix}/dashboard`);
