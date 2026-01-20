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
