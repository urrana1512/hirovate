import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiFileText, FiClock } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import DataTable from '../../components/common/DataTable';
import SearchFilter from '../../components/common/SearchFilter';
import EmptyState from '../../components/common/EmptyState';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await api.get('/student/applications');
        setApplications(res.data.data || []);
      } catch {
        toast.error('Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const filtered = applications.filter((app) => {
    const matchesSearch =
      !search ||
      app.company?.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      app.job?.title?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status" />
        </div>
      </PageTransition>
    );
  }

  const columns = [
    {
      key: 'company',
      header: 'Company',
      sortable: true,
      sortKey: 'company.companyName',
      render: (app) => (
        <div className="d-flex align-items-center gap-3">
          <img
            src={
              app.company?.logoUrl ||
              app.company?.logo ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(app.company?.companyName || 'C')}&background=1A1F26&color=B8F36B`
            }
            alt={app.company?.companyName || 'Company'}
            className="rounded-3"
            style={{ width: 40, height: 40, objectFit: 'cover' }}
          />
          <div>
            <div className="fw-semibold">{app.company?.companyName || 'Company'}</div>
            <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
              {app.company?.industry || 'Hiring Partner'}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'job',
      header: 'Job Role',
      sortable: true,
      sortKey: 'job.title',
      render: (app) =>
        app.job ? (
          <div>
            <div className="fw-semibold small">{app.job.title}</div>
            <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
              {app.job.role}
            </div>
          </div>
        ) : (
          <span style={{ color: 'var(--hv-text-secondary)' }}>—</span>
        )
    },
    {
      key: 'schedule',
      header: 'Interview Schedule',
