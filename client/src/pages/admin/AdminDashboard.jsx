import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  FiUsers, FiBriefcase, FiCheckSquare, FiCalendar, FiActivity,
  FiArrowRight, FiShield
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

const AdminDashboard = () => {
  const { chartColors } = useTheme();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRecruiters: 0,
    totalCompanies: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalSlots: 0,
    pendingRecruiters: []
  });
  const [pendingOrganizersCount, setPendingOrganizersCount] = useState(0);
  const [pendingJobFestsCount, setPendingJobFestsCount] = useState(0);
  const [liveJobFestsCount, setLiveJobFestsCount] = useState(0);
  const [totalJobFestsCount, setTotalJobFestsCount] = useState(0);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const [dashRes, orgRes, jfRes, logsRes] = await Promise.allSettled([
        api.get('/admin/dashboard'),
        api.get('/admin/organizers?status=pending'),
        api.get('/admin/jobfests'),
        api.get('/admin/logs')
      ]);

      if (dashRes.status === 'fulfilled') {
        setStats(dashRes.value.data.data);
      } else {
        toast.error('Failed to load dashboard metrics');
      }
      if (orgRes.status === 'fulfilled') {
        setPendingOrganizersCount((orgRes.value.data?.data || []).length);
      }
      if (jfRes.status === 'fulfilled') {
        const jfs = jfRes.value.data?.data || [];
        setTotalJobFestsCount(jfs.length);
        setLiveJobFestsCount(jfs.filter((j) => j.status === 'Live').length);
        setPendingJobFestsCount(jfs.filter((j) => j.status === 'Pending Approval').length);
      }
      if (logsRes.status === 'fulfilled') {
        setRecentLogs((logsRes.value.data?.data || []).slice(0, 6));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/users/${id}/status`, { status: 'approved' });
      toast.success('Recruiter account approved successfully!');
      fetchStats();
    } catch {
      toast.error('Failed to approve account');
    }
  };

  const trendData = [
    { name: 'Mon', active: 30 },
    { name: 'Tue', active: 45 },
    { name: 'Wed', active: 28 },
    { name: 'Thu', active: 64 },
    { name: 'Fri', active: 40 }
  ];

  if (loading) {
    return (
      <PageTransition>
        <div className="mb-4">
          <SkeletonLoader type="text" width="260px" height="28px" className="mb-2" />
          <SkeletonLoader type="text" width="380px" height="16px" />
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

  const totalPendingActions =
    (stats.pendingRecruiters?.length || 0) + pendingOrganizersCount + pendingJobFestsCount;

  const tooltipStyle = {
    backgroundColor: chartColors.elevated,
    border: `1px solid ${chartColors.grid}`,
    borderRadius: '10px',
    color: chartColors.textPrimary,
    fontSize: '0.8rem'
  };

  return (
    <PageTransition>
      <PageHeader
        title="Platform Control Overview"
        subtitle="Monitor platform growth, moderate organizations & JobFests, and audit system activity."
        badge={
          totalPendingActions > 0 ? (
            <StatusBadge status="pending" pulse label={`${totalPendingActions} Pending Actions`} />
          ) : (
            <StatusBadge status="approved" label="All Queues Clear" />
          )
        }
        actions={
          <>
            <Link to="/admin/organizers" className="btn btn-outline-primary">
              <FiShield size={15} /> Organizers ({pendingOrganizersCount})
            </Link>
            <Link to="/admin/jobfests" className="btn btn-primary">
              <FiCalendar size={15} /> JobFest Queue ({pendingJobFestsCount})
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="row g-3 mb-4"
      >
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Registered Students"
            value={stats.totalStudents}
            icon={<FiUsers size={18} />}
            tone="accent"
            subtitle={`${stats.totalApplications} total applications`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Recruiters & Companies"
            value={stats.totalRecruiters}
            icon={<FiBriefcase size={18} />}
            tone="info"
            subtitle={`${stats.totalCompanies} company profiles`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="JobFests (Live / Total)"
            value={`${liveJobFestsCount} / ${totalJobFestsCount}`}
            icon={<FiCalendar size={18} />}
            tone="secondary"
            subtitle={`${pendingJobFestsCount} awaiting approval`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Vacancies & Slots"
            value={stats.totalJobs}
            icon={<FiCheckSquare size={18} />}
            tone="warning"
            subtitle={`${stats.totalSlots} interview slots`}
          />
        </div>
      </motion.div>

      {/* Chart + Priority Moderation Queue */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <ChartContainer
            title="Platform Activity Funnel"
            subtitle="Weekly administrative and placement event throughput"
            height={280}
          >
            <ResponsiveContainer>
              <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminActiveGrad" x1="0" y1="0" x2="0" y2="1">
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
                  dataKey="active"
                  stroke={chartColors.accent}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#adminActiveGrad)"
                  name="Active Audits"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="col-lg-4">
          <div className="hv-card p-4 h-100 d-flex flex-column text-start">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 fs-widget">Recruiter Approvals</h5>
              <Link to="/admin/recruiters" className="small">View all</Link>
            </div>

            <div className="d-flex flex-column gap-2.5 overflow-auto flex-grow-1" style={{ maxHeight: '280px' }}>
              {stats.pendingRecruiters.length > 0 ? (
                stats.pendingRecruiters.map((rec) => (
                  <div key={rec._id} className="hv-card-elevated p-3 d-flex justify-content-between align-items-center gap-2">
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">{rec.name}</div>
                      <div className="font-mono text-truncate" style={{ fontSize: '0.7rem', color: 'var(--hv-text-secondary)' }}>
                        {rec.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary flex-shrink-0"
                      onClick={() => handleApprove(rec._id)}
                    >
                      Approve
                    </button>
                  </div>
                ))
              ) : (
                <div className="hv-card-elevated p-4 text-center my-auto small" style={{ color: 'var(--hv-text-secondary)' }}>
                  No pending recruiter approvals.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div className="hv-card p-4 text-start">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-0 fs-widget d-flex align-items-center gap-2">
              <FiActivity size={16} style={{ color: 'var(--hv-accent)' }} /> Recent System Activity
            </h5>
          </div>
          <Link to="/admin/logs" className="small fw-semibold d-inline-flex align-items-center gap-1">
            Full Audit Log <FiArrowRight size={13} />
          </Link>
        </div>

        {recentLogs.length === 0 ? (
          <div className="hv-card-elevated p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
            No recent administrative logs recorded.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Details</th>
                  <th>Actor</th>
                  <th className="text-end">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log._id}>
                    <td><span className="font-mono small fw-semibold">{log.action}</span></td>
                    <td className="small" style={{ color: 'var(--hv-text-secondary)' }}>{log.details}</td>
                    <td className="small">{log.user?.email || 'System'}</td>
                    <td className="text-end font-mono small" style={{ color: 'var(--hv-text-secondary)' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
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

export default AdminDashboard;
