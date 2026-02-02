import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  FiBriefcase, FiUsers, FiAward, FiCalendar, FiActivity,
  FiArrowRight, FiPlus, FiSliders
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

const RecruiterDashboard = () => {
  const { chartColors } = useTheme();
  const [stats, setStats] = useState({
    totalApplicants: 0,
    shortlistedCount: 0,
    selectedCount: 0,
    rejectedCount: 0,
    activeJobsCount: 0,
    totalSlots: 0,
    capacityLeft: 0,
    trendData: []
  });
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [eventSettings, setEventSettings] = useState({
    startDate: '2027-03-30',
    endDate: '2027-03-31',
    eventName: 'Hirovate 2027',
    organizer: 'Hirovate Technologies'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [settingsRes, dashRes, appRes] = await Promise.allSettled([
          api.get('/settings'),
          api.get('/recruiter/dashboard'),
          api.get('/recruiter/applicants')
        ]);

        if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data) {
          setEventSettings(settingsRes.value.data.data);
        }
        if (dashRes.status === 'fulfilled') {
          setStats(dashRes.value.data.data);
        } else {
          toast.error('Failed to load dashboard metrics');
        }
        if (appRes.status === 'fulfilled') {
          setRecentApplicants((appRes.value.data?.data || []).slice(0, 5));
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <PageTransition>
        <div className="mb-4">
          <SkeletonLoader type="text" width="240px" height="28px" className="mb-2" />
          <SkeletonLoader type="text" width="360px" height="16px" />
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
              <SkeletonLoader type="text" width="35%" height="18px" className="mb-4" />
              <SkeletonLoader type="text" width="100%" height="220px" />
            </div>
          </div>
          <div className="col-lg-4">
            <div className="hv-card p-4" style={{ minHeight: '320px' }}>
              <SkeletonLoader type="text" width="50%" height="18px" className="mb-4" />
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

  const chartData = (stats.trendData || []).map((item) => ({
    name: item.name,
    value: item.applicants ?? item.value ?? 0
  }));

  return (
    <PageTransition>
      <PageHeader
        title="Hiring Manager Hub"
        subtitle="Monitor active requisitions, applicant pipeline, and live interview queues."
        actions={
          <>
            <Link to="/recruiter/queue" className="btn btn-outline-primary">
              <FiActivity size={15} /> Live Queue
            </Link>
            <Link to="/recruiter/jobs" className="btn btn-primary">
              <FiPlus size={15} /> Manage Jobs
            </Link>
          </>
        }
      />

      {/* Event Schedule Verification Banner */}
      <div
        className="hv-card p-3 p-md-4 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        style={{ borderLeft: '3px solid var(--hv-warning)' }}
      >
        <div className="text-start">
          <div className="d-flex align-items-center gap-2 mb-1">
            <StatusBadge status="pending" label="Drive Schedule Window" />
            <span className="small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>
              {new Date(eventSettings.startDate).toLocaleDateString()} — {new Date(eventSettings.endDate).toLocaleDateString()}
            </span>
          </div>
          <h5 className="fw-bold mb-0">{eventSettings.eventName} Placement Drive</h5>
          <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
            Coordinated by <strong style={{ color: 'var(--hv-text-primary)' }}>{eventSettings.organizer}</strong> · Align your company attendance hours before opening slots.
          </p>
        </div>
        <Link to="/recruiter/profile" className="btn btn-outline-primary flex-shrink-0">
          <FiSliders size={14} /> Configure Hours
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
            title="Active Jobs"
            value={stats.activeJobsCount}
            icon={<FiBriefcase size={18} />}
            tone="accent"
            subtitle="Open requisitions"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Applicants"
            value={stats.totalApplicants}
            icon={<FiUsers size={18} />}
            tone="info"
            subtitle="Across all job drives"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Shortlisted Pool"
            value={stats.shortlistedCount}
            icon={<FiAward size={18} />}
            tone="secondary"
            subtitle={`${stats.selectedCount} selected`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Interview Slots"
            value={stats.totalSlots}
            icon={<FiCalendar size={18} />}
            tone="warning"
            subtitle={`${stats.capacityLeft} seats remaining`}
          />
        </div>
      </motion.div>

      {/* Chart + Pipeline Funnel Summary */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <ChartContainer
            title="Daily Applicant Traffic"
            subtitle="Weekly candidate inflow across your active vacancies"
            height={280}
          >
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="recruiterTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.accent} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={chartColors.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <YAxis stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={chartColors.accent}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#recruiterTrendGrad)"
                  name="Applicants"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="col-lg-4">
          <div className="hv-card p-4 h-100 d-flex flex-column justify-content-between text-start">
            <div>
              <h5 className="fw-bold mb-1 fs-widget">Pipeline Yield</h5>
              <p className="small mb-4" style={{ color: 'var(--hv-text-secondary)' }}>
                Candidate conversion summary across your hiring funnel.
              </p>

              <div className="d-flex flex-column gap-3">
                {[
                  { label: 'Total Applicants', count: stats.totalApplicants, pct: 100, color: 'var(--hv-info)' },
                  {
                    label: 'Shortlisted',
                    count: stats.shortlistedCount,
                    pct: stats.totalApplicants ? Math.round((stats.shortlistedCount / stats.totalApplicants) * 100) : 0,
                    color: 'var(--hv-secondary)'
                  },
                  {
                    label: 'Selected Offers',
                    count: stats.selectedCount,
                    pct: stats.totalApplicants ? Math.round((stats.selectedCount / stats.totalApplicants) * 100) : 0,
                    color: 'var(--hv-accent)'
                  },
                  {
                    label: 'Rejected',
                    count: stats.rejectedCount,
                    pct: stats.totalApplicants ? Math.round((stats.rejectedCount / stats.totalApplicants) * 100) : 0,
                    color: 'var(--hv-danger)'
                  }
                ].map((row) => (
                  <div key={row.label}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span style={{ color: 'var(--hv-text-secondary)' }}>{row.label}</span>
                      <span className="font-mono fw-semibold">{row.count} ({row.pct}%)</span>
                    </div>
                    <div className="progress" style={{ height: '6px' }}>
                      <div className="progress-bar" style={{ width: `${row.pct}%`, backgroundColor: row.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <Link to="/recruiter/applicants" className="btn btn-outline-primary flex-grow-1">
                Review Candidates
              </Link>
              <Link to="/recruiter/jobfests" className="btn btn-primary flex-grow-1">
                Join JobFest
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applicants Table */}
      <div className="hv-card p-4 text-start">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-0 fs-widget">Recent Applicants</h5>
            <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
              Latest candidates who applied to your posted roles
            </p>
          </div>
          <Link to="/recruiter/applicants" className="small fw-semibold d-inline-flex align-items-center gap-1">
            Open ATS <FiArrowRight size={13} />
          </Link>
        </div>

        {recentApplicants.length === 0 ? (
          <div className="hv-card-elevated p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
            No candidates have applied yet. Post an opening or join a live JobFest drive.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Role</th>
                  <th>Course / CGPA</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentApplicants.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="fw-semibold">{app.student?.name || 'Candidate'}</div>
                      <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
                        {app.student?.email}
                      </div>
                    </td>
                    <td>{app.job?.title || 'Role'}</td>
                    <td className="font-mono small">
                      {app.studentProfile?.courseName || '—'} · {app.studentProfile?.cgpa || 'N/A'}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default RecruiterDashboard;
