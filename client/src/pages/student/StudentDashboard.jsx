import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import {
  FiBriefcase, FiCalendar, FiTrendingUp, FiLayers, FiArrowRight,
  FiClock, FiCheckCircle, FiMapPin
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useTheme } from '../../context/useTheme';
import PageTransition from '../../components/PageTransition';
import SkeletonLoader from '../../components/SkeletonLoader';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ChartContainer from '../../components/common/ChartContainer';
import StatusBadge from '../../components/common/StatusBadge';

const StudentDashboard = () => {
  const { chartColors } = useTheme();
  const [data, setData] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [registeredJobFests, setRegisteredJobFests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventSettings, setEventSettings] = useState({
    startDate: '2027-03-30',
    endDate: '2027-03-31',
    eventName: 'Hirovate 2027',
    organizer: 'Hirovate Technologies'
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [settingsRes, dashRes, appsRes, jobsRes, jfRes] = await Promise.allSettled([
          api.get('/settings'),
          api.get('/student/dashboard'),
          api.get('/student/applications'),
          api.get('/student/jobs'),
          api.get('/student/jobfests/registrations')
        ]);

        if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data) {
          setEventSettings(settingsRes.value.data.data);
        }
        if (dashRes.status === 'fulfilled') {
          setData(dashRes.value.data.data);
        } else {
          toast.error('Failed to load dashboard data');
        }
        if (appsRes.status === 'fulfilled') {
          setApplications(appsRes.value.data?.data || []);
        }
        if (jobsRes.status === 'fulfilled') {
          setRecommendedJobs((jobsRes.value.data?.data || []).slice(0, 3));
        }
        if (jfRes.status === 'fulfilled') {
          setRegisteredJobFests(jfRes.value.data?.data || []);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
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
        <div className="row g-3">
          <div className="col-lg-8">
            <div className="hv-card p-4" style={{ minHeight: '320px' }}>
              <SkeletonLoader type="text" width="30%" height="18px" className="mb-4" />
              <SkeletonLoader type="text" width="100%" height="220px" />
            </div>
          </div>
          <div className="col-lg-4">
            <div className="hv-card p-4" style={{ minHeight: '320px' }}>
              <SkeletonLoader type="text" width="45%" height="18px" className="mb-4" />
              <SkeletonLoader type="text" width="100%" height="220px" />
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  const tooltipStyle = {
    backgroundColor: chartColors.elevated,
    border: `1px solid ${chartColors.grid}`,
    borderRadius: '10px',
    color: chartColors.textPrimary,
    fontSize: '0.8rem'
  };

  const firstName = user.name?.split(' ')[0] || 'Student';
  const profileCompletion = data?.profileCompletion || 10;

  return (
    <PageTransition>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Track applications, upcoming JobFest drives, and ATS readiness in real time."
        actions={
          <>
            <Link to="/student/queue" className="btn btn-outline-primary">
              <FiClock size={15} /> Live Queue
            </Link>
            <Link to="/student/jobs" className="btn btn-primary">
              Browse Openings <FiArrowRight size={15} />
            </Link>
          </>
        }
      />

      {/* Compact Event Notice Strip */}
      <div
        className="hv-card p-3 p-md-4 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        style={{
          background: `linear-gradient(135deg, var(--hv-card) 0%, var(--hv-elevated) 100%)`,
          borderLeft: '3px solid var(--hv-accent)'
        }}
      >
        <div className="text-start">
          <div className="d-flex align-items-center gap-2 mb-1">
            <StatusBadge status="live" label="Upcoming Placement Drive" />
            <span className="small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>
              {new Date(eventSettings.startDate).toLocaleDateString()} — {new Date(eventSettings.endDate).toLocaleDateString()}
            </span>
          </div>
          <h5 className="fw-bold mb-0">{eventSettings.eventName}</h5>
          <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
            Hosted by <strong style={{ color: 'var(--hv-text-primary)' }}>{eventSettings.organizer}</strong> · Keep your profile &amp; admit cards ready.
          </p>
        </div>
        <Link to="/student/jobfests" className="btn btn-outline-primary flex-shrink-0">
          Explore JobFests <FiArrowRight size={14} />
        </Link>
      </div>

      {/* KPI Row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="row g-3 mb-4"
      >
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Applications Submitted"
            value={data?.applicationsCount || 0}
            icon={<FiLayers size={18} />}
            tone="accent"
            subtitle="Active role submissions"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Upcoming Interviews"
            value={data?.upcomingInterviewsCount || 0}
            icon={<FiCalendar size={18} />}
            tone="warning"
            subtitle="Scheduled interview slots"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="ATS Resume Score"
            value={`${data?.resumeScore || 0}%`}
            icon={<FiTrendingUp size={18} />}
            tone="secondary"
            subtitle="Based on latest scan"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Registered JobFests"
            value={registeredJobFests.length}
            icon={<FiBriefcase size={18} />}
            tone="info"
            subtitle="Enrolled placement drives"
          />
        </div>
      </motion.div>

      {/* Main Analytics + Profile Completion */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <ChartContainer
            title="Application & Profile Activity"
            subtitle="Recent milestone momentum across your placement journey"
            height={270}
          >
            <ResponsiveContainer>
              <AreaChart data={data?.timeline || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="studentActivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.accent} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={chartColors.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="title" stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <YAxis stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="id"
                  stroke={chartColors.accent}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#studentActivityGrad)"
                  name="Activity Score"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="col-lg-4">
          <div className="hv-card p-4 h-100 d-flex flex-column justify-content-between text-start">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="fw-bold mb-0 fs-widget">Profile Readiness</h5>
                <span className="font-mono fw-bold" style={{ color: 'var(--hv-accent)' }}>
                  {profileCompletion}%
                </span>
              </div>
              <p className="small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                Complete education, skills, projects, and resume to maximize recruiter visibility.
              </p>
              <div className="progress mb-4" style={{ height: '7px' }}>
                <div className="progress-bar" style={{ width: `${profileCompletion}%` }} />
              </div>

              <h6 className="fw-bold small text-uppercase tracking-wider mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                Interview Schedule
              </h6>
              {data?.upcomingInterviewsCount > 0 ? (
                <div className="hv-card-elevated p-3 d-flex align-items-center gap-3">
                  <div
                    className="hv-icon-box"
                    style={{ backgroundColor: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' }}
                  >
                    <FiCheckCircle size={17} />
                  </div>
                  <div>
                    <div className="small fw-semibold">
                      {data.upcomingInterviewsCount} Interview{data.upcomingInterviewsCount > 1 ? 's' : ''} Scheduled
                    </div>
                    <Link to="/student/applications" className="small text-decoration-none">
                      View admit card &amp; venue →
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="hv-card-elevated p-3 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                  No scheduled interviews yet. Apply to active openings to get shortlisted.
                </div>
              )}
            </div>

            <div className="d-flex gap-2 mt-4">
              <Link to="/student/profile" className="btn btn-outline-primary flex-grow-1">
                Edit Profile
              </Link>
              <Link to="/student/resume-analyzer" className="btn btn-primary flex-grow-1">
                Scan Resume
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Analytics + Recent Applications + Recommended Jobs */}
      <div className="row g-3">
        <div className="col-lg-5">
          <ChartContainer
            title="Skill Readiness Breakdown"
            subtitle="Estimated competency distribution across domains"
            height={250}
          >
            <ResponsiveContainer>
              <BarChart data={data?.skillAnalytics || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <YAxis stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill={chartColors.secondary} radius={[6, 6, 0, 0]} name="Proficiency (%)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="col-lg-7">
          <div className="hv-card p-4 h-100 text-start d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0 fs-widget">Recent Applications</h5>
                <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
                  Latest status updates from hiring teams
                </p>
              </div>
              <Link to="/student/applications" className="small fw-semibold">
                All Applications →
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="hv-card-elevated p-4 text-center my-auto small" style={{ color: 'var(--hv-text-secondary)' }}>
                You haven&apos;t submitted any job applications yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Company</th>
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.slice(0, 4).map((app) => (
                      <tr key={app._id}>
                        <td className="fw-semibold">{app.job?.title || 'Hiring Role'}</td>
                        <td style={{ color: 'var(--hv-text-secondary)' }}>{app.company?.companyName || 'Company'}</td>
                        <td><StatusBadge status={app.status} /></td>
                        <td className="text-end">
                          <Link to={`/student/admit-card/${app._id}`} className="btn btn-sm btn-outline-secondary">
                            Admit Card
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {recommendedJobs.length > 0 && (
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold text-uppercase tracking-wider" style={{ color: 'var(--hv-text-secondary)' }}>
                    Recommended Openings
                  </span>
                  <Link to="/student/jobs" className="small">View all</Link>
                </div>
                <div className="row g-2">
                  {recommendedJobs.map((job) => (
                    <div className="col-md-4" key={job._id}>
                      <Link
                        to="/student/jobs"
                        className="hv-card-elevated p-2.5 d-block text-decoration-none h-100"
                      >
                        <div className="small fw-semibold text-truncate" style={{ color: 'var(--hv-text-primary)' }}>
                          {job.title}
                        </div>
                        <div className="text-truncate" style={{ fontSize: '0.73rem', color: 'var(--hv-text-secondary)' }}>
                          {job.company?.companyName}
                        </div>
                        <div className="mt-1 d-flex align-items-center gap-1" style={{ fontSize: '0.7rem', color: 'var(--hv-accent)' }}>
                          <FiMapPin size={11} /> {job.location}
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default StudentDashboard;
