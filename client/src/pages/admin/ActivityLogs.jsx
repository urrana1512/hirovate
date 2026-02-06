import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiActivity } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import SearchFilter from '../../components/common/SearchFilter';
import DataTable from '../../components/common/DataTable';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/admin/logs');
        setLogs(res.data.data || []);
      } catch {
        toast.error('Failed to load activity log');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filtered = logs.filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.action?.toLowerCase().includes(q) ||
      log.details?.toLowerCase().includes(q) ||
      log.user?.email?.toLowerCase().includes(q)
    );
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
      key: 'action',
      header: 'Action',
      sortable: true,
      render: (log) => (
        <span className="font-mono small fw-semibold d-inline-flex align-items-center gap-1.5">
          <FiActivity size={13} style={{ color: 'var(--hv-accent)' }} />
          {log.action}
        </span>
      )
    },
    {
      key: 'details',
      header: 'Details',
      render: (log) => (
        <span className="small" style={{ color: 'var(--hv-text-secondary)' }}>
          {log.details}
        </span>
      )
    },
    {
      key: 'actor',
      header: 'Actor',
      sortable: true,
      sortKey: 'user.email',
      render: (log) => <span className="font-mono small">{log.user?.email || 'Admin'}</span>
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      sortable: true,
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (log) => (
        <span className="font-mono small" style={{ color: 'var(--hv-text-secondary)' }}>
          {new Date(log.createdAt).toLocaleString()}
        </span>
      )
    }
  ];

  return (
    <PageTransition>
      <PageHeader
        title="Transactional Activity History"
        subtitle="Audit administrative approvals, organizer profile updates, and system changes."
      />

      <SearchFilter
        searchValue={search}
        onSearchChange={setSearch}
        placeholder="Filter logs by action, details, or email..."
      />

      <DataTable
        columns={columns}
        data={filtered}
        emptyTitle="No Platform Activities Logged"
        emptyDescription="System audit entries will appear here as actions occur."
      />
    </PageTransition>
  );
};

export default ActivityLogs;
