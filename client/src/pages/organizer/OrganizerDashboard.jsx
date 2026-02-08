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
                      <FiFileText size={14} /> View Verification Document
                    </a>
                  ) : (
                    <span style={{ color: 'var(--hv-text-secondary)' }}>No document uploaded</span>
                  )}
                </div>
                <hr className="my-2" />
                <div className="row">
                  <div className="col-6">
                    <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Expected Students</span>
                    <span className="font-mono fw-bold fs-5">{profile.intent?.expectedStudents || 0}</span>
                  </div>
                  <div className="col-6">
                    <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Expected Companies</span>
                    <span className="font-mono fw-bold fs-5">{profile.intent?.expectedCompanies || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="hv-card p-4 text-start">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--hv-accent)' }}>
                <FiUser size={16} /> Authorized Representative
              </h6>
              <div className="row g-3 small">
                <div className="col-sm-6 col-md-3">
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Full Name</span>
                  <span className="fw-semibold">{profile.representative?.fullName || 'Not Specified'}</span>
                </div>
                <div className="col-sm-6 col-md-3">
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Designation</span>
                  <span className="fw-semibold">{profile.representative?.designation || 'Not Specified'}</span>
                </div>
                <div className="col-sm-6 col-md-3">
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Email</span>
                  <span className="font-mono">{profile.representative?.email || 'Not Specified'}</span>
                </div>
                <div className="col-sm-6 col-md-3">
                  <span className="d-block" style={{ color: 'var(--hv-text-secondary)' }}>Phone</span>
                  <span className="font-mono">{profile.representative?.phone || 'Not Specified'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageHeader
        title={`Welcome back, ${profile.orgName || 'Organization'}`}
        subtitle="Manage your JobFests, approve participating companies, and monitor live queues."
        badge={<StatusBadge status="approved" label="Verified Host" />}
        actions={
          <Link to="/organizer/jobfests?action=create" className="btn btn-primary">
            <FiPlus size={15} /> Create New JobFest
          </Link>
        }
      />

      {/* KPI Grid */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="row g-3 mb-4"
      >
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Active JobFests"
            value={stats?.activeJobFests || 0}
            icon={<FiCalendar size={18} />}
            tone="accent"
            subtitle={`${jobFests.length} total created`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Participating Companies"
            value={stats?.totalCompanies || 0}
            icon={<FiUsers size={18} />}
            tone="secondary"
            subtitle="Approved employers"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Students Registered"
            value={stats?.totalStudents || 0}
            icon={<FiUsers size={18} />}
            tone="info"
            subtitle="Across all drives"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Interviews Today"
            value={stats?.upcomingInterviewsCount || 0}
            icon={<FiClock size={18} />}
            tone="warning"
            subtitle="Scheduled sessions"
          />
        </div>
      </motion.div>

      {/* JobFests Overview + Activity Feed */}
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="hv-card p-4 h-100 text-start d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 fs-widget">Your JobFests</h5>
              <Link to="/organizer/jobfests" className="small fw-semibold">
                Manage All →
              </Link>
            </div>

            {jobFests.length === 0 ? (
              <div className="hv-card-elevated p-4 text-center my-auto small" style={{ color: 'var(--hv-text-secondary)' }}>
                No JobFests created yet. Click &ldquo;Create New JobFest&rdquo; to launch your first placement drive.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2.5">
                {jobFests.slice(0, 4).map((jf) => (
                  <Link
                    key={jf._id}
                    to="/organizer/jobfests"
                    className="hv-card-elevated p-3 d-flex justify-content-between align-items-center text-decoration-none"
                  >
                    <div className="min-w-0">
                      <div className="fw-semibold text-truncate" style={{ color: 'var(--hv-text-primary)' }}>
                        {jf.title}
                      </div>
                      <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
                        {jf.venueName}, {jf.city} · {jf.companiesCount || 0} companies · {jf.studentsCount || 0} students
                      </div>
                    </div>
                    <StatusBadge status={jf.status} />
                  </Link>
                ))}
              </div>
            )}

            <div className="d-grid gap-2 mt-4 pt-3 border-top">
              <Link
                to="/organizer/jobfests"
                className="hv-card-elevated p-3 d-flex align-items-center justify-content-between text-decoration-none"
              >
                <div className="d-flex align-items-center gap-3">
                  <span className="hv-icon-box" style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}>
                    <FiUsers size={16} />
                  </span>
                  <div>
                    <div className="small fw-bold" style={{ color: 'var(--hv-text-primary)' }}>Review Recruiter Applications</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--hv-text-secondary)' }}>Approve or decline companies per JobFest</div>
                  </div>
                </div>
                <FiArrowRight style={{ color: 'var(--hv-text-secondary)' }} />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="hv-card p-4 h-100 text-start">
            <h5 className="fw-bold mb-3 fs-widget">Recent Activity Feed</h5>
            <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
              {stats?.activities && stats.activities.length > 0 ? (
                <div className="d-flex flex-column gap-2.5">
                  {stats.activities.map((act, index) => (
                    <div key={index} className="hv-card-elevated p-3 d-flex gap-3 align-items-start">
                      <div
                        className="hv-icon-box"
                        style={{
                          width: '34px',
                          height: '34px',
                          backgroundColor: act.type === 'company_apply' ? 'var(--hv-secondary-soft)' : 'var(--hv-info-soft)',
                          color: act.type === 'company_apply' ? 'var(--hv-secondary)' : 'var(--hv-info)'
                        }}
                      >
                        {act.type === 'company_apply' ? <FiCheckCircle size={15} /> : <FiUsers size={15} />}
                      </div>
                      <div className="flex-grow-1 min-w-0">
                        <div className="d-flex justify-content-between align-items-center gap-2">
                          <span className="fw-semibold small">{act.title}</span>
                          <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--hv-text-secondary)' }}>
                            {new Date(act.time).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
                          {act.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="hv-card-elevated p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                  No recent activity detected.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default OrganizerDashboard;
