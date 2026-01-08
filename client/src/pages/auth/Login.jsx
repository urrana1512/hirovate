import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import axios from 'axios';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield, FiActivity, FiCheckCircle } from 'react-icons/fi';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState('password');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loginMethod === 'otp') {
      toast.info('OTP Login is currently disabled. Please sign in with your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`http://${window.location.hostname}:5000/api/auth/login`, formData);
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success('Signed in successfully!');

      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'company') navigate('/recruiter/dashboard');
      else if (user.role === 'organizer') navigate('/organizer/dashboard');
      else navigate('/student/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-5 px-3"
      style={{ paddingTop: '6rem', backgroundColor: 'var(--hv-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="hv-card overflow-hidden shadow-lg w-100 mt-4"
        style={{ maxWidth: '940px' }}
      >
        <div className="row g-0">
          {/* Left Panel */}
          <div
            className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 hero-grid-pattern border-end text-start"
            style={{ minHeight: '520px', backgroundColor: 'var(--hv-sidebar)' }}
          >
            <div className="position-relative" style={{ zIndex: 5 }}>
              <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2">
                <img src="/logo-light.png" alt="Hirovate" className="logo-light-only" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
                <img src="/logo-dark.png" alt="Hirovate" className="logo-dark-only" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
                <span className="fw-bold fs-4 font-display" style={{ color: 'var(--hv-text-primary)' }}>Hirovate</span>
              </Link>
            </div>

            <div className="position-relative my-auto py-4" style={{ zIndex: 5 }}>
              <span
                className="badge rounded-pill px-2.5 py-1 mb-3 fw-semibold text-uppercase tracking-wider"
                style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', fontSize: '0.68rem' }}
              >
                Unified Placement Desk
              </span>
              <h3 className="fw-bold mb-2">Empowering Next-Gen Hiring</h3>
              <p className="small leading-relaxed mb-4" style={{ color: 'var(--hv-text-secondary)' }}>
                Access your candidate applications, recruiter pipelines, JobFest host controls, or live interview queues.
              </p>

              <div className="d-flex flex-column gap-2.5 small" style={{ color: 'var(--hv-text-secondary)' }}>
                <div className="d-flex align-items-center gap-2">
                  <FiActivity size={15} style={{ color: 'var(--hv-accent)' }} /> Real-time Socket.IO interview queues
                </div>
                <div className="d-flex align-items-center gap-2">
                  <FiShield size={15} style={{ color: 'var(--hv-secondary)' }} /> Verified institutions &amp; employers
                </div>
                <div className="d-flex align-items-center gap-2">
                  <FiCheckCircle size={15} style={{ color: 'var(--hv-info)' }} /> Instant QR admit cards &amp; ATS scans
                </div>
              </div>
            </div>

            <div className="position-relative small font-mono" style={{ zIndex: 5, color: 'var(--hv-text-secondary)' }}>
              Hirovate Enterprise Platform
            </div>
          </div>

          {/* Right Panel: Form */}
