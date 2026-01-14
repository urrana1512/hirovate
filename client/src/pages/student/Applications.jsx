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
      render: (app) =>
        app.slot ? (
          <div>
            <div className="font-mono small fw-semibold">
              {app.slot.startTime} — {app.slot.endTime}
            </div>
            <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
              {app.slot.venue}
            </div>
          </div>
        ) : (
          <div>
            <div className="small fw-semibold" style={{ color: 'var(--hv-accent)' }}>
              Direct Application
            </div>
            <div className="small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
              Main Placements Hall
            </div>
          </div>
        )
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (app) => <StatusBadge status={app.status} />
    },
    {
      key: 'actions',
      header: 'Action',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (app) =>
        app.status === 'interview_scheduled' ? (
          <Link to={`/student/admit-card/${app._id}`} className="btn btn-sm btn-outline-primary">
            <FiFileText size={13} /> Admit Card
          </Link>
        ) : (
          <Link to={`/student/admit-card/${app._id}`} className="btn btn-sm btn-outline-secondary">
            View Pass
          </Link>
        )
    }
  ];

  return (
    <PageTransition>
      <PageHeader
        title="My Applications"
        subtitle="Track the real-time status of all your submitted applications and interview passes."
        actions={
          <Link to="/student/jobs" className="btn btn-primary">
            Browse Openings
          </Link>
        }
      />

      {applications.length === 0 ? (
        <EmptyState
          icon={<FiClock size={22} />}
          title="No Applications Found"
          description="You haven't applied to any companies yet. Browse open roles or JobFest drives to get started."
          action={
            <Link to="/student/jobs" className="btn btn-primary">
              Explore Open Roles
            </Link>
          }
        />
      ) : (
        <>
          <SearchFilter
            searchValue={search}
            onSearchChange={setSearch}
            placeholder="Search by company or job title..."
            filters={[
              {
                label: 'Filter by status',
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: '', label: 'All Statuses' },
                  { value: 'applied', label: 'Applied' },
                  { value: 'shortlisted', label: 'Shortlisted' },
                  { value: 'interview_scheduled', label: 'Interview Scheduled' },
                  { value: 'selected', label: 'Selected' },
                  { value: 'rejected', label: 'Rejected' }
                ]
              }
            ]}
          />
          <DataTable columns={columns} data={filtered} />
        </>
      )}
    </PageTransition>
  );
};

export default Applications;
