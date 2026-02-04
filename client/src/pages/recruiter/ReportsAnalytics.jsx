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
        subtitle="Pipeline yield metrics, conversion breakdown, and candidate funnel ratios."
      />

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Total Applicants" value={stats?.totalApplicants || 0} icon={<FiUsers size={18} />} tone="info" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Shortlisted" value={stats?.shortlistedCount || 0} icon={<FiTrendingUp size={18} />} tone="secondary" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Selected Offers" value={stats?.selectedCount || 0} icon={<FiBarChart2 size={18} />} tone="accent" />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard title="Rejected" value={stats?.rejectedCount || 0} icon={<FiPieChart size={18} />} tone="danger" />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <ChartContainer title="Hiring Funnel Comparison" subtitle="Candidates across each evaluation stage" height={300}>
            <ResponsiveContainer>
              <BarChart data={barData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <YAxis stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill={chartColors.accent} radius={[6, 6, 0, 0]} name="Candidates" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div className="col-lg-5">
          <ChartContainer title="Decision Distribution" subtitle="Ratio of shortlisted, selected, and rejected outcomes" height={300}>
            {pieData.length === 0 ? (
              <div className="h-100 d-flex align-items-center justify-content-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                No candidate decisions recorded yet.
              </div>
            ) : (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartContainer>
        </div>
      </div>
    </PageTransition>
  );
};

export default ReportsAnalytics;
