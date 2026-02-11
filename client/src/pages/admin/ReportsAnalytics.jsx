import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiDownload, FiUsers, FiBriefcase, FiLayers, FiFileText } from 'react-icons/fi';
import api from '../../services/api';
import { useTheme } from '../../context/useTheme';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ChartContainer from '../../components/common/ChartContainer';

const ReportsAnalytics = () => {
  const { chartColors } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load drive statistics');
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

  const reportsData = [
    { name: 'Students', count: stats?.totalStudents || 0 },
    { name: 'Companies', count: stats?.totalCompanies || 0 },
    { name: 'Job Openings', count: stats?.totalJobs || 0 },
    { name: 'Applications', count: stats?.totalApplications || 0 }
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
        title="Platform Placements Yield"
        subtitle="Evaluate student conversions, company participation, and growth summaries."
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => toast.success('Placement yield summary exported!')}
            >
              <FiDownload size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              <FiDownload size={14} /> Print Report
            </button>
          </>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Students" value={stats?.totalStudents || 0} icon={<FiUsers size={18} />} tone="accent" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Companies" value={stats?.totalCompanies || 0} icon={<FiBriefcase size={18} />} tone="secondary" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Posted Jobs" value={stats?.totalJobs || 0} icon={<FiLayers size={18} />} tone="info" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Applications" value={stats?.totalApplications || 0} icon={<FiFileText size={18} />} tone="warning" />
        </div>
      </div>

      <ChartContainer
        title="Platform Growth Metrics"
        subtitle="Cumulative entity distribution across the Hirovate ecosystem"
        height={340}
      >
        <ResponsiveContainer>
          <BarChart data={reportsData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
            <XAxis dataKey="name" stroke={chartColors.text} tick={{ fontSize: 12, fill: chartColors.text }} />
            <YAxis stroke={chartColors.text} tick={{ fontSize: 12, fill: chartColors.text }} />
            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} />
            <Bar dataKey="count" fill={chartColors.accent} radius={[6, 6, 0, 0]} name="Count" />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </PageTransition>
  );
};

export default ReportsAnalytics;
