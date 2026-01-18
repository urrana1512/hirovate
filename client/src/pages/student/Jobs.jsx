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
