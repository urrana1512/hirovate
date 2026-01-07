import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { FiMenu, FiX, FiChevronDown } from 'react-icons/fi';
import api from '../services/api';
import ThemeToggle from './common/ThemeToggle';
import './PublicNavbar.css';

const PublicNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [featuresDropdownOpen, setFeaturesDropdownOpen] = useState(false);
  const [profileImg, setProfileImg] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token') || user.token;
  const isLoggedIn = !!token && !!user.role;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
        // Fallback
      }
    };
    if (isLoggedIn) fetchProfileImg();
  }, [isLoggedIn, user.role]);

  useEffect(() => {
    const closeDropdown = (e) => {
      if (!e.target.closest('.user-dropdown-container')) setDropdownOpen(false);
    };
    if (dropdownOpen) document.addEventListener('click', closeDropdown);
    return () => document.removeEventListener('click', closeDropdown);
  }, [dropdownOpen]);

  const toggleMobileMenu = () => setMobileMenuOpen((o) => !o);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('organizerStatus');
    window.location.href = '/login';
  };

  const getDashboardPath = () => {
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'company' || user.role === 'recruiter') return '/recruiter/dashboard';
    if (user.role === 'organizer') return '/organizer/dashboard';
    return '/student/dashboard';
  };

  const getProfilePath = () => {
    if (user.role === 'admin') return '/admin/settings';
    if (user.role === 'company' || user.role === 'recruiter') return '/recruiter/profile';
    if (user.role === 'organizer') return '/organizer/settings';
    return '/student/profile';
  };

  return (
    <nav className={`public-navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container d-flex align-items-center justify-content-between h-100">
        {/* Brand Logo */}
        <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
          <img
            src="/logo-light.png"
            alt="Hirovate"
            className="logo-light-only"
            style={{ width: '28px', height: '28px', borderRadius: '6px', objectFit: 'cover' }}
          />
          <img
            src="/logo-dark.png"
            alt="Hirovate"
            className="logo-dark-only"
            style={{ width: '28px', height: '28px', borderRadius: '6px', objectFit: 'cover' }}
          />
          <span className="fw-bold fs-5 font-display" style={{ color: 'var(--hv-text-primary)', letterSpacing: '-0.02em' }}>
            Hirovate
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="desktop-menu d-none d-xl-flex align-items-center gap-4">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/how-it-works" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>How It Works</NavLink>
          <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Events</NavLink>
          <NavLink to="/jobs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Jobs</NavLink>

          <div
            className="features-dropdown-container"
            onMouseEnter={() => setFeaturesDropdownOpen(true)}
            onMouseLeave={() => setFeaturesDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setFeaturesDropdownOpen((o) => !o)}
              className="btn btn-link nav-link text-decoration-none border-0 p-0 d-flex align-items-center gap-1"
              style={{ background: 'transparent' }}
            >
              <span>Solutions</span>
              <FiChevronDown
                size={14}
                style={{ transition: 'transform 0.2s', transform: featuresDropdownOpen ? 'rotate(180deg)' : 'none' }}
              />
            </button>
            {featuresDropdownOpen && (
              <div
                className="position-absolute start-0 mt-2 hv-card shadow-lg p-1.5"
                style={{ width: '190px', zIndex: 1000, backgroundColor: 'var(--hv-elevated)' }}
              >
                <Link to="/for-organizations" className="dropdown-item nav-dropdown-item py-2 px-3 rounded-2 d-block text-start" onClick={() => setFeaturesDropdownOpen(false)}>
                  For Organizations
                </Link>
                <Link to="/for-companies" className="dropdown-item nav-dropdown-item py-2 px-3 rounded-2 d-block text-start" onClick={() => setFeaturesDropdownOpen(false)}>
                  For Companies
                </Link>
                <Link to="/for-students" className="dropdown-item nav-dropdown-item py-2 px-3 rounded-2 d-block text-start" onClick={() => setFeaturesDropdownOpen(false)}>
                  For Students
                </Link>
              </div>
            )}
          </div>

          <NavLink to="/pricing" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Pricing</NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>About</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Contact</NavLink>
        </div>

        {/* Desktop CTAs */}
        <div className="desktop-ctas d-none d-xl-flex align-items-center gap-2">
          <ThemeToggle />

          {isLoggedIn ? (
            <div className="position-relative user-dropdown-container ms-1">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="user-profile-btn"
              >
                <img
                  src={
                    profileImg ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=1A1F26&color=B8F36B`
                  }
                  alt="Avatar"
                  className="user-avatar"
                />
                <span className="fw-semibold small" style={{ color: 'var(--hv-text-primary)' }}>
                  {user.name}
                </span>
              </button>

              {dropdownOpen && (
                <div
                  className="position-absolute end-0 mt-2 hv-card shadow-lg p-1.5"
                  style={{ width: '185px', zIndex: 1000, backgroundColor: 'var(--hv-elevated)' }}
                >
                  <Link to={getDashboardPath()} className="dropdown-item py-2 px-3 rounded-2 d-block text-start" onClick={() => setDropdownOpen(false)}>
                    Dashboard
                  </Link>
                  <Link to={getProfilePath()} className="dropdown-item py-2 px-3 rounded-2 d-block text-start" onClick={() => setDropdownOpen(false)}>
                    My Profile
                  </Link>
                  <hr className="my-1" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="dropdown-item py-2 px-3 rounded-2 text-start w-100 border-0 bg-transparent"
                    style={{ color: 'var(--hv-danger)' }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-secondary btn-sm px-3">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm px-3">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="d-flex d-xl-none align-items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn"
            onClick={toggleMobileMenu}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-menu d-xl-none">
          <div className="container py-3 d-flex flex-column gap-2 text-start">
            <Link to="/" className="mobile-nav-link" onClick={toggleMobileMenu}>Home</Link>
            <Link to="/how-it-works" className="mobile-nav-link" onClick={toggleMobileMenu}>How It Works</Link>
            <Link to="/events" className="mobile-nav-link" onClick={toggleMobileMenu}>Events</Link>
            <Link to="/jobs" className="mobile-nav-link" onClick={toggleMobileMenu}>Jobs</Link>

            <span className="mobile-nav-section-title px-2 pt-2 text-uppercase">Solutions</span>
            <Link to="/for-organizations" className="mobile-nav-link ps-4" onClick={toggleMobileMenu}>For Organizations</Link>
            <Link to="/for-companies" className="mobile-nav-link ps-4" onClick={toggleMobileMenu}>For Companies</Link>
            <Link to="/for-students" className="mobile-nav-link ps-4" onClick={toggleMobileMenu}>For Students</Link>

            <Link to="/pricing" className="mobile-nav-link" onClick={toggleMobileMenu}>Pricing</Link>
            <Link to="/about" className="mobile-nav-link" onClick={toggleMobileMenu}>About</Link>
            <Link to="/contact" className="mobile-nav-link" onClick={toggleMobileMenu}>Contact</Link>

            <hr className="my-2" />
            {isLoggedIn ? (
              <div className="d-flex flex-column gap-2">
                <Link to={getDashboardPath()} className="btn btn-primary w-100" onClick={toggleMobileMenu}>
                  Go to Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline-danger w-100">
                  Logout
                </button>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login" className="btn btn-outline-secondary flex-grow-1" onClick={toggleMobileMenu}>Login</Link>
                <Link to="/register" className="btn btn-primary flex-grow-1" onClick={toggleMobileMenu}>Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
