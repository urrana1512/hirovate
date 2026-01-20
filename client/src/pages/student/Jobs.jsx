import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  FiBriefcase, FiMapPin, FiDollarSign, FiCalendar, FiClock, FiX
} from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import SearchFilter from '../../components/common/SearchFilter';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedMode, setSelectedMode] = useState('');

  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          api.get('/student/jobs'),
          api.get('/student/applications')
        ]);
        setJobs(jobsRes.data.data || []);
        const appIds = new Set(
          (appsRes.data.data || []).map((app) => app.job?._id?.toString()).filter(Boolean)
        );
        setAppliedJobIds(appIds);
      } catch {
        toast.error('Failed to load active job postings');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleOpenApplyModal = (job) => {
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  const handleConfirmApply = async () => {
    setApplying(true);
    try {
      const companyId = selectedJob.company?._id || selectedJob.company;
      await api.post('/student/applications', {
        companyId,
        jobId: selectedJob._id
      });
      toast.success(`Successfully applied for ${selectedJob.title}!`);
      setAppliedJobIds((prev) => {
        const next = new Set(prev);
        next.add(selectedJob._id?.toString());
        return next;
      });
      setShowApplyModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skillsRequired?.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType =
      selectedType === '' ||
      (selectedType === 'internship' && job.title?.toLowerCase().includes('intern')) ||
      (selectedType === 'job' && !job.title?.toLowerCase().includes('intern'));

    const matchesMode = selectedMode === '' || job.workMode === selectedMode;
    return matchesSearch && matchesType && matchesMode;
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

  return (
    <PageTransition>
      <PageHeader
        title="Explore Open Vacancies"
        subtitle="Search and apply directly for internships and full-time roles across Hirovate."
      />

      <SearchFilter
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search by job title, company, or skills..."
        filters={[
          {
            label: 'Job Type',
            value: selectedType,
            onChange: setSelectedType,
            options: [
              { value: '', label: 'All Job Types' },
              { value: 'job', label: 'Full-time Job' },
              { value: 'internship', label: 'Internship' }
            ]
          },
          {
            label: 'Work Mode',
            value: selectedMode,
            onChange: setSelectedMode,
            options: [
              { value: '', label: 'All Work Modes' },
              { value: 'on-site', label: 'On-site' },
              { value: 'remote', label: 'Remote' },
              { value: 'hybrid', label: 'Hybrid' }
            ]
          }
        ]}
      />

      {filteredJobs.length === 0 ? (
        <EmptyState
          icon={<FiBriefcase size={22} />}
          title="No vacancy postings match your filters"
          description="Adjust your search query or work-mode filter to discover more roles."
        />
      ) : (
        <div className="row g-3">
          {filteredJobs.map((job) => {
            const isClosed = job.status === 'closed' || job.company?.status === 'hiring_closed';
            const isApplied = appliedJobIds.has(job._id?.toString());

            return (
              <div className="col-md-6" key={job._id}>
                <div
                  className="hv-card p-4 h-100 d-flex flex-column text-start"
                  style={isClosed ? { opacity: 0.65, borderStyle: 'dashed', borderColor: 'var(--hv-danger)' } : {}}
                >
                  <div className="d-flex gap-3 align-items-start mb-3">
                    <img
                      src={
                        job.company?.logoUrl ||
                        job.company?.logo ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company?.companyName || 'C')}&background=1A1F26&color=B8F36B`
                      }
                      alt={job.company?.companyName || 'Company'}
                      className="rounded-3 border"
                      style={{ width: 48, height: 48, objectFit: 'cover' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h5 className="fw-bold mb-0 text-truncate">{job.title}</h5>
                        {isClosed && <StatusBadge status="closed" />}
                      </div>
                      <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                        {job.company?.companyName} · {job.role}
                      </p>
                    </div>
                    <span
                      className="badge rounded-pill text-capitalize px-2.5 py-1"
                      style={{
                        backgroundColor: 'var(--hv-elevated)',
                        color: 'var(--hv-text-secondary)',
                        border: '1px solid var(--hv-border)'
                      }}
                    >
                      {job.workMode}
                    </span>
                  </div>

                  <div className="row g-2 mb-3 small" style={{ color: 'var(--hv-text-secondary)' }}>
                    <div className="col-6 d-flex align-items-center gap-1.5">
                      <FiDollarSign size={14} style={{ color: 'var(--hv-accent)' }} />
                      <strong style={{ color: 'var(--hv-text-primary)' }}>{job.salaryPackage}</strong>
                    </div>
                    <div className="col-6 d-flex align-items-center gap-1.5">
                      <FiBriefcase size={14} style={{ color: 'var(--hv-secondary)' }} />
                      <span>{job.experienceRequired}</span>
                    </div>
                    <div className="col-6 d-flex align-items-center gap-1.5">
                      <FiMapPin size={14} style={{ color: 'var(--hv-info)' }} />
                      <span>{job.location}</span>
                    </div>
                    <div className="col-6 d-flex align-items-center gap-1.5 font-mono">
                      <FiCalendar size={14} style={{ color: 'var(--hv-warning)' }} />
                      <span>{new Date(job.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {job.skillsRequired && job.skillsRequired.length > 0 && (
                    <div className="d-flex flex-wrap gap-1.5 mb-3">
                      {job.skillsRequired.map((skill, idx) => (
                        <span
                          key={idx}
                          className="badge rounded-pill px-2.5 py-1 font-mono"
                          style={{
                            backgroundColor: 'var(--hv-elevated)',
                            color: 'var(--hv-text-secondary)',
                            border: '1px solid var(--hv-border)',
                            fontSize: '0.72rem'
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {job.availability && job.availability.length > 0 && (
                    <div className="hv-card-elevated p-3 mb-3">
                      <div className="small fw-semibold mb-2 d-flex align-items-center gap-1.5">
                        <FiClock size={13} style={{ color: 'var(--hv-accent)' }} /> Interview Schedules
                      </div>
                      <div className="d-flex flex-column gap-1.5">
                        {job.availability.map((avail, idx) => (
                          <div key={idx} className="d-flex justify-content-between align-items-center small">
                            <span style={{ color: 'var(--hv-text-secondary)' }}>
                              {new Date(avail.date).toLocaleDateString()}
                            </span>
                            <span className="font-mono small fw-semibold" style={{ color: 'var(--hv-accent)' }}>
                              {avail.startTime} — {avail.endTime}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-3 border-top d-flex justify-content-end">
                    {isClosed ? (
                      <button type="button" className="btn btn-outline-secondary" disabled>
                        Interview Closed
                      </button>
                    ) : isApplied ? (
                      <button type="button" className="btn btn-outline-secondary" disabled>
                        Already Applied
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={() => handleOpenApplyModal(job)}>
                        Direct Apply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && selectedJob && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'var(--hv-backdrop)', zIndex: 1080 }}
          onClick={() => setShowApplyModal(false)}
        >
          <div
            className="hv-card p-4 w-100 text-start"
            style={{ maxWidth: '540px', backgroundColor: 'var(--hv-card)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 className="fw-bold mb-0">Apply for {selectedJob.title}</h5>
                <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>
                  {selectedJob.company?.companyName} · {selectedJob.salaryPackage}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-link p-1 border-0"
                style={{ color: 'var(--hv-text-secondary)' }}
                onClick={() => setShowApplyModal(false)}
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="hv-card-elevated p-3 mb-3 small">
              <div className="fw-bold mb-1">{selectedJob.title}</div>
              <div style={{ color: 'var(--hv-text-secondary)' }}>
                Company: <strong style={{ color: 'var(--hv-text-primary)' }}>{selectedJob.company?.companyName || 'N/A'}</strong>
              </div>
              <div style={{ color: 'var(--hv-text-secondary)' }}>
                Location: <strong style={{ color: 'var(--hv-text-primary)' }}>{selectedJob.location} ({selectedJob.workMode})</strong>
              </div>
            </div>

            <div className="alert alert-info small d-flex align-items-center gap-2 mb-4">
              <FiClock size={16} style={{ flexShrink: 0 }} />
              <span>Recruiters will review your profile and notify you about interview slots and live queues.</span>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setShowApplyModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={handleConfirmApply} disabled={applying}>
                {applying ? 'Applying...' : 'Confirm & Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};

export default Jobs;
