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
    {
      label: 'System',
      items: [
        { path: '/admin/notifications', name: 'Alert Broadcasts', icon: <FiBell /> },
        { path: '/admin/feedback', name: 'Ratings & Comments', icon: <FiMessageSquare /> },
        { path: '/admin/settings', name: 'System Options', icon: <FiSettings /> },
        { path: '/admin/help', name: 'Developer Help', icon: <FiHelpCircle /> }
      ]
    }
  ];

  const organizerGroups =
    organizerStatus === 'approved'
      ? [
          {
            label: 'Organizer Hub',
            items: [
              { path: '/organizer/dashboard', name: 'Dashboard Hub', icon: <FiHome /> },
              { path: '/organizer/jobfests', name: 'My JobFests', icon: <FiCalendar /> },
              { path: '/organizer/settings', name: 'Org Settings', icon: <FiSettings /> }
            ]
          }
        ]
      : [
          {
            label: 'Onboarding',
            items: [
              { path: '/organizer/dashboard', name: 'Application Status', icon: <FiHome /> },
              { path: '/organizer/settings', name: 'Org Settings', icon: <FiSettings /> }
            ]
          }
        ];

  const menuGroups =
    role === 'admin'
      ? adminGroups
      : role === 'company'
        ? recruiterGroups
        : role === 'organizer'
          ? organizerGroups
          : studentGroups;

  const roleLabel =
    role === 'company' ? 'Recruiter' : role === 'admin' ? 'Super Admin' : role === 'organizer' ? 'Organizer' : 'Student';

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img
            src="/logo-light.png"
            alt="Hirovate"
            className="logo-light-only"
            style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
          />
          <img
            src="/logo-dark.png"
            alt="Hirovate"
            className="logo-dark-only"
            style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
          />
          {!collapsed && <span style={{ letterSpacing: '-0.02em' }}>Hirovate</span>}
        </div>
        <button
          type="button"
          className="sidebar-toggle-btn d-none d-md-flex"
          onClick={toggleSidebar}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FiChevronRight size={15} /> : <FiChevronLeft size={15} />}
        </button>
      </div>

      <nav className="sidebar-menu" aria-label="Primary Sidebar Navigation">
        {menuGroups.map((group) => (
          <div key={group.label} className="d-flex flex-column gap-1">
            <div className="sidebar-section-label">{group.label}</div>
            {group.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => onNavigate?.()}
                  title={collapsed ? item.name : undefined}
                  className={`menu-item ${isActive ? 'active' : ''}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarIndicator"
                      className="position-absolute start-0 top-0 bottom-0 end-0"
                      style={{
                        backgroundColor: 'var(--hv-accent-soft)',
                        borderLeft: '2.5px solid var(--hv-accent)',
                        borderRadius: 'var(--radius-sm)',
                        zIndex: 0
                      }}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="menu-icon">{item.icon}</span>
                  <span className="menu-text">{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-card" title={collapsed ? `${user.name || 'User'} (${roleLabel})` : undefined}>
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=1A1F26&color=B8F36B`}
            alt={user.name || 'User'}
            style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
          />
          {!collapsed && (
            <div className="min-w-0 text-start">
              <div className="small fw-semibold text-truncate" style={{ color: 'var(--hv-text-primary)', fontSize: '0.8rem' }}>
                {user.name || 'User'}
              </div>
              <div className="text-truncate" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.7rem' }}>
                {roleLabel}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="menu-item w-100 text-start"
          onClick={handleLogout}
          title={collapsed ? 'Log Out' : undefined}
          style={{ color: 'var(--hv-danger)' }}
        >
          <span className="menu-icon"><FiLogOut /></span>
          <span className="menu-text">Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
