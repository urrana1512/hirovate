import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import axios from 'axios';
import {
  FiUser, FiBriefcase, FiMail, FiLock, FiPhone,
  FiChevronRight, FiArrowLeft, FiAward, FiActivity
} from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const res = await axios.post(`http://${window.location.hostname}:5000/api/auth/register`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: selectedRole === 'company' ? 'company' : selectedRole === 'organizer' ? 'organizer' : 'student'
      });

      toast.success(res.data.message || 'Registration initiated!');
      navigate(`/verify-otp?userId=${res.data.userId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roleChoices = [
    {
      id: 'student',
      title: 'Student Registration',
      desc: 'Build your placement profile, analyze your resume, and join live JobFest queues.',
      icon: <FiAward size={20} />,
      tone: 'var(--hv-accent)',
      bg: 'var(--hv-accent-soft)',
      tags: ['Job Board', 'ATS Resume Scan', 'Live Queue']
    },
    {
      id: 'organizer',
      title: 'College / Organization',
      desc: 'Host structured multi-company JobFests, approve recruiters, and monitor event yields.',
      icon: <FiActivity size={20} />,
      tone: 'var(--hv-secondary)',
      bg: 'var(--hv-secondary-soft)',
      tags: ['Host JobFests', 'Recruiter Screening', 'Queue Monitor']
    },
    {
      id: 'company',
      title: 'Company / Recruiter',
      desc: 'Apply to campus drives or post standalone roles and manage live interview rooms.',
      icon: <FiBriefcase size={20} />,
      tone: 'var(--hv-info)',
      bg: 'var(--hv-info-soft)',
      tags: ['Post Vacancies', 'Candidate ATS', 'Live Drive Queue']
    }
  ];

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
        style={{ maxWidth: '980px' }}
      >
        <div className="row g-0">
          <div
            className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 hero-grid-pattern border-end text-start"
            style={{ minHeight: '580px', backgroundColor: 'var(--hv-sidebar)' }}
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
                Onboarding
              </span>
              <h3 className="fw-bold mb-2">Join the Placement Ecosystem</h3>
              <p className="small leading-relaxed mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                Select your role to unlock dedicated tools for candidates, institutions, or hiring teams.
              </p>
            </div>

            <div className="position-relative small font-mono" style={{ zIndex: 5, color: 'var(--hv-text-secondary)' }}>
              OTP-verified secure onboarding
            </div>
          </div>

          <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center text-start">
            <AnimatePresence mode="wait">
              {!selectedRole ? (
                <motion.div
                  key="role-choices"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-4">
                    <h3 className="fw-bold mb-1">Create your account</h3>
                    <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                      Choose your profile type to get started.
                    </p>
                  </div>

                  <div className="d-flex flex-column gap-3 mb-4">
                    {roleChoices.map((role) => (
                      <div
                        key={role.id}
                        onClick={() => setSelectedRole(role.id)}
                        className="hv-card-elevated p-3 d-flex align-items-center justify-content-between gap-3 cursor-pointer hover-lift"
                      >
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="hv-icon-box"
                            style={{ width: '44px', height: '44px', backgroundColor: role.bg, color: role.tone }}
                          >
                            {role.icon}
                          </div>
                          <div>
                            <h6 className="fw-bold mb-1" style={{ fontSize: '0.95rem' }}>{role.title}</h6>
                            <p className="small mb-2" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.8rem' }}>
                              {role.desc}
                            </p>
                            <div className="d-flex flex-wrap gap-1.5">
                              {role.tags.map((t) => (
                                <span
                                  key={t}
                                  className="badge rounded-pill px-2 py-0.5"
                                  style={{
                                    backgroundColor: 'var(--hv-card)',
                                    color: 'var(--hv-text-secondary)',
                                    border: '1px solid var(--hv-border)',
                                    fontSize: '0.68rem'
                                  }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <FiChevronRight size={18} style={{ color: 'var(--hv-text-secondary)', flexShrink: 0 }} />
                      </div>
                    ))}
                  </div>

                  <div className="text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                    Already have an account? <Link to="/login" className="fw-semibold">Sign In</Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="role-form"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="btn btn-link p-0 text-decoration-none mb-3 d-inline-flex align-items-center gap-1.5 small fw-semibold"
                    style={{ color: 'var(--hv-text-secondary)' }}
                  >
                    <FiArrowLeft size={14} /> Back to profile types
                  </button>

                  <div className="mb-4">
                    <h3 className="fw-bold mb-1">
                      {selectedRole === 'student'
                        ? 'Student Sign Up'
                        : selectedRole === 'organizer'
                          ? 'Institution Sign Up'
                          : 'Company Sign Up'}
                    </h3>
                    <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                      Complete your registration details to receive your verification OTP.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label">
                        {selectedRole === 'company'
                          ? 'Company Name'
                          : selectedRole === 'organizer'
                            ? 'Organization / College Name'
                            : 'Full Name'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text border-end-0"><FiUser size={15} /></span>
                        <input
                          type="text"
                          name="name"
                          className="form-control border-start-0 ps-0"
                          placeholder={
                            selectedRole === 'company'
                              ? 'TechCorp Inc.'
                              : selectedRole === 'organizer'
                                ? 'National Institute of Technology'
                                : 'Jane Doe'
                          }
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text border-end-0"><FiMail size={15} /></span>
                        <input
                          type="email"
                          name="email"
                          className="form-control border-start-0 ps-0"
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Phone Number</label>
                      <div className="input-group">
                        <span className="input-group-text border-end-0"><FiPhone size={15} /></span>
                        <input
                          type="tel"
                          name="phone"
                          className="form-control border-start-0 ps-0"
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-sm-6">
                        <label className="form-label">Password</label>
                        <div className="input-group">
                          <span className="input-group-text border-end-0"><FiLock size={15} /></span>
                          <input
                            type="password"
                            name="password"
                            className="form-control border-start-0 ps-0"
                            placeholder="Min. 6 characters"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength="6"
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">Confirm Password</label>
                        <div className="input-group">
                          <span className="input-group-text border-end-0"><FiLock size={15} /></span>
                          <input
                            type="password"
                            name="confirmPassword"
                            className="form-control border-start-0 ps-0"
                            placeholder="Re-enter password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            minLength="6"
                          />
                        </div>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-100 py-2.5 mb-3" disabled={loading}>
                      {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                  </form>

                  <div className="text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                    Already have an account? <Link to="/login" className="fw-semibold">Sign In</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
