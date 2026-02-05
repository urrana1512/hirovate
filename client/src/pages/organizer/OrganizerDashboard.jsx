import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiCalendar, FiUsers, FiClock, FiPlus, FiArrowRight,
  FiCheckCircle, FiLock, FiGlobe, FiFileText, FiUser
} from 'react-icons/fi';
import api from '../../services/api';
import CompleteProfileWizard from './CompleteProfileWizard';
import SkeletonLoader from '../../components/SkeletonLoader';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

const OrganizerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [jobFests, setJobFests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const profRes = await api.get('/organizer/profile');
      const profileData = profRes.data.data;
      setProfile(profileData);

      if (profileData && profileData.status) {
        localStorage.setItem('organizerStatus', profileData.status);
      }

      if (profileData && profileData.status === 'approved') {
        const [statsRes, jfRes] = await Promise.allSettled([
          api.get('/organizer/dashboard/stats'),
          api.get('/organizer/jobfests')
        ]);
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);
        if (jfRes.status === 'fulfilled') setJobFests(jfRes.value.data.data || []);
      }
    } catch (error) {
      console.error('[Dashboard Error]', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const profRes = await api.get('/organizer/profile');
        const profileData = profRes.data.data;
        if (!active) return;
        setProfile(profileData);

        if (profileData && profileData.status) {
          localStorage.setItem('organizerStatus', profileData.status);
        }

        if (profileData && profileData.status === 'approved') {
          const [statsRes, jfRes] = await Promise.allSettled([
            api.get('/organizer/dashboard/stats'),
            api.get('/organizer/jobfests')
          ]);
          if (!active) return;
          if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);
          if (jfRes.status === 'fulfilled') setJobFests(jfRes.value.data.data || []);
        }
      } catch (error) {
        console.error('[Dashboard Error]', error);
        if (active) toast.error('Failed to load dashboard data');
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <PageTransition>
        <div className="mb-4">
          <SkeletonLoader type="text" width="260px" height="28px" className="mb-2" />
          <SkeletonLoader type="text" width="340px" height="16px" />
        </div>
        <div className="row g-3 mb-4">
          {[1, 2, 3, 4].map((i) => (
            <div className="col-sm-6 col-xl-3" key={i}>
              <div className="hv-card p-4">
                <SkeletonLoader type="text" width="55%" height="14px" className="mb-3" />
                <SkeletonLoader type="text" width="35%" height="30px" />
              </div>
            </div>
          ))}
        </div>
      </PageTransition>
    );
  }

  if (!profile?.description) {
    return <CompleteProfileWizard profile={profile} onComplete={fetchDashboardData} />;
  }

  // Pre-Approval Locked Screen View
  if (profile.status !== 'approved') {
    const statusLabel =
      profile.status === 'more_info'
        ? 'Action Required: Additional Information Requested'
        : profile.status === 'rejected'
          ? 'Verification Declined'
          : 'Application Under Review';

    return (
      <PageTransition>
        <PageHeader
          title="Organization Verification Center"
          subtitle="Your institutional profile is being reviewed before JobFest hosting tools unlock."
          badge={<StatusBadge status={profile.status} />}
        />

        <div
          className="hv-card p-4 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          style={{
            borderLeft: `3px solid ${
              profile.status === 'rejected'
                ? 'var(--hv-danger)'
                : profile.status === 'more_info'
                  ? 'var(--hv-info)'
                  : 'var(--hv-warning)'
            }`
          }}
        >
          <div className="d-flex align-items-center gap-3 text-start">
            <div
              className="hv-icon-box"
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: profile.status === 'rejected' ? 'var(--hv-danger-soft)' : 'var(--hv-warning-soft)',
                color: profile.status === 'rejected' ? 'var(--hv-danger)' : 'var(--hv-warning)'
              }}
            >
              <FiLock size={22} />
            </div>
            <div>
              <h5 className="fw-bold mb-1">{statusLabel}</h5>
              <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                {profile.status === 'more_info'
                  ? `Feedback: ${profile.moreInfoNote || 'Please update your details.'}`
                  : profile.status === 'rejected'
                    ? `Reason for decline: ${profile.moreInfoNote || 'Verification checks did not pass.'}`
                    : 'Expected review timeframe: 24–48 hours. You will gain full access once approved.'}
              </p>
            </div>
          </div>

          {profile.status === 'more_info' && (
            <Link to="/organizer/settings" className="btn btn-primary flex-shrink-0">
              Modify Profile Details
            </Link>
          )}
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            <div className="hv-card p-4 h-100 text-start">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--hv-accent)' }}>
                <FiGlobe size={16} /> Organization Info
              </h6>
              <div className="d-flex flex-column gap-2.5 small">
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Organization Name</span>
                  <span className="fw-semibold">{profile.orgName}</span>
                </div>
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Type</span>
                  <span className="fw-semibold">{profile.orgType}</span>
                </div>
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Established Year</span>
                  <span className="font-mono">{profile.yearEstablished || 'N/A'}</span>
                </div>
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Website</span>
                  <span>{profile.website || 'Not Specified'}</span>
                </div>
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Description</span>
                  <span style={{ color: 'var(--hv-text-secondary)' }}>{profile.description}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="hv-card p-4 h-100 text-start">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--hv-accent)' }}>
                <FiFileText size={16} /> Credentials &amp; Scale
              </h6>
              <div className="d-flex flex-column gap-2.5 small">
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Registration / License ID</span>
                  <span className="font-mono">{profile.registrationNumber || 'Not Specified'}</span>
                </div>
                <div>
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Verification Document</span>
                  {profile.verificationDocUrl ? (
                    <a href={profile.verificationDocUrl} target="_blank" rel="noreferrer" className="fw-semibold d-inline-flex align-items-center gap-1 mt-1">
