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
