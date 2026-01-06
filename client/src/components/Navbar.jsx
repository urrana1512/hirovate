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
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('organizerStatus');
    window.location.href = '/login';
  };

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="icon-btn d-md-none flex-shrink-0"
          onClick={toggleMobileSidebar}
          aria-label="Toggle navigation menu"
        >
          <FiMenu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="d-flex align-items-center gap-1.5 small min-w-0">
          <span className="d-none d-sm-inline" style={{ color: 'var(--hv-text-secondary)' }}>
            {roleDisplay}
          </span>
          <FiChevronRight size={13} className="d-none d-sm-inline flex-shrink-0" style={{ color: 'var(--hv-text-secondary)' }} />
          <span className="fw-semibold text-truncate text-capitalize" style={{ color: 'var(--hv-text-primary)' }}>
            {pageTitle}
          </span>
        </nav>
      </div>

      <div className="navbar-actions">
        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <FiSearch size={14} style={{ color: 'var(--hv-text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Quick jump (jobs, queue, drives)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Quick navigation search"
          />
        </form>

        <ThemeToggle />

        <NotificationPanel role={role} />

        <div className="position-relative" ref={dropdownRef}>
          <button
            type="button"
            className="user-profile-btn"
            onClick={() => setDropdownOpen((o) => !o)}
            aria-expanded={dropdownOpen}
          >
            <img
              src={
                profileImg ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=1A1F26&color=B8F36B`
              }
              alt="User Avatar"
              className="user-avatar"
            />
            <div className="user-info d-none d-sm-block">
              <span className="user-name">{user.name || 'User'}</span>
              <span className="user-role">{roleDisplay}</span>
            </div>
          </button>

          {dropdownOpen && (
            <div
              className="position-absolute end-0 mt-2 hv-card shadow-lg p-1.5"
              style={{ width: '200px', zIndex: 1050, backgroundColor: 'var(--hv-elevated)' }}
            >
              <div className="px-3 py-2 border-bottom mb-1 text-start">
                <div className="small fw-bold text-truncate">{user.name || 'User'}</div>
                <div className="text-truncate" style={{ fontSize: '0.72rem', color: 'var(--hv-text-secondary)' }}>
                  {user.email || roleDisplay}
                </div>
              </div>
              <Link
                to={profilePath}
                onClick={() => setDropdownOpen(false)}
                className="dropdown-item d-flex align-items-center gap-2"
              >
                <FiUser size={14} /> My Profile
              </Link>
              <Link
                to={settingsPath}
                onClick={() => setDropdownOpen(false)}
                className="dropdown-item d-flex align-items-center gap-2"
              >
                <FiSettings size={14} /> Settings
              </Link>
              <hr className="my-1" />
              <button
                type="button"
                onClick={handleLogout}
                className="dropdown-item d-flex align-items-center gap-2 w-100 text-start border-0 bg-transparent"
                style={{ color: 'var(--hv-danger)' }}
              >
                <FiLogOut size={14} /> Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
