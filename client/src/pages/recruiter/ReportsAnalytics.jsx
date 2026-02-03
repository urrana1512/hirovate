import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiBarChart2, FiPieChart, FiTrendingUp, FiUsers } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../services/api';
import { useTheme } from '../../context/useTheme';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import ChartContainer from '../../components/common/ChartContainer';
import StatCard from '../../components/common/StatCard';

const ReportsAnalytics = () => {
  const { chartColors } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/recruiter/dashboard');
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load analytics data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status" />
        </div>
      </PageTransition>
    );
  }

  const COLORS = [chartColors.info, chartColors.accent, chartColors.danger];
  const pieData = stats
    ? [
        { name: 'Shortlisted', value: stats.shortlistedCount || 0 },
        { name: 'Selected', value: stats.selectedCount || 0 },
        { name: 'Rejected', value: stats.rejectedCount || 0 }
      ].filter((d) => d.value > 0)
    : [];

  const barData = [
    { name: 'Applicants', count: stats?.totalApplicants || 0 },
    { name: 'Shortlisted', count: stats?.shortlistedCount || 0 },
    { name: 'Selected', count: stats?.selectedCount || 0 },
    { name: 'Rejected', count: stats?.rejectedCount || 0 }
  ];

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
        title="Hiring Reports & Analytics"
