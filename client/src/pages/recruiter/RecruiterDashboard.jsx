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
