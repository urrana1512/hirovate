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
