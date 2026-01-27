import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  FiPlay, FiPause, FiUserCheck, FiUserMinus, FiChevronRight,
  FiGrid, FiClock, FiCheckCircle, FiUsers, FiAward
} from 'react-icons/fi';
import api from '../../services/api';
import { socket } from '../../services/socket';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

const QueueDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [venue, setVenue] = useState('Interview Room A');
  const [loading, setLoading] = useState(false);
  const [queueData, setQueueData] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/recruiter/jobs');
        setJobs(res.data.data || []);
        if (res.data.data?.length > 0) {
          setSelectedJobId(res.data.data[0]._id);
        }
      } catch {
        toast.error('Failed to load active jobs');
      }
    };
    fetchJobs();
  }, []);

  const fetchQueueDetails = async (jobId) => {
    if (!jobId) return;
    setLoading(true);
    try {
      const res = await api.get(`/queue/recruiter/${jobId}`);
      setQueueData(res.data.data);
    } catch {
      toast.error('Failed to fetch queue details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedJobId) return;

    let active = true;
    const loadQueue = async () => {
      try {
        const res = await api.get(`/queue/recruiter/${selectedJobId}`);
        if (active) setQueueData(res.data.data);
      } catch {
        if (active) toast.error('Failed to fetch queue details');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadQueue();
    socket.emit('join_company_room', selectedJobId);

    const handleQueueUpdate = (payload) => {
      if (payload.jobId === selectedJobId) {
        loadQueue();
      }
    };

    socket.on('queue_updated', handleQueueUpdate);
    return () => {
      active = false;
      socket.off('queue_updated', handleQueueUpdate);
    };
  }, [selectedJobId]);

  const handleStartSession = async () => {
    if (!selectedJobId) return toast.warning('Please select a job role first!');
    try {
      const res = await api.post('/queue/start', { jobId: selectedJobId, venue });
      toast.success('Live interview drive successfully started!');
      setQueueData(res.data.data);
      fetchQueueDetails(selectedJobId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start queue session');
    }
  };

  const handleNextCandidate = async () => {
    if (!queueData?.queue?._id) return;
    try {
      const res = await api.post('/queue/next', { queueId: queueData.queue._id });
      toast.success(res.data.message);
      fetchQueueDetails(selectedJobId);
    } catch {
      toast.error('Failed to call next candidate');
    }
  };

  const handleSkipCandidate = async () => {
    if (!queueData?.queue?._id) return;
    try {
      await api.post('/queue/skip', { queueId: queueData.queue._id });
      toast.success('Candidate delayed in queue successfully!');
      fetchQueueDetails(selectedJobId);
    } catch {
      toast.error('Failed to delay candidate');
    }
  };

  const handleMarkAbsent = async () => {
    if (!queueData?.queue?._id) return;
    try {
      await api.post('/queue/absent', { queueId: queueData.queue._id });
      toast.warning('Candidate marked absent! Calling next in line...');
      fetchQueueDetails(selectedJobId);
    } catch {
      toast.error('Failed to mark candidate absent');
    }
  };

  const handleToggleQueue = async (status) => {
    if (!queueData?.queue?._id) return;
    try {
      await api.put('/queue/toggle', { queueId: queueData.queue._id, status });
      toast.info(`Queue session is now ${status === 'paused' ? 'Paused' : 'Active'}`);
      fetchQueueDetails(selectedJobId);
    } catch {
      toast.error('Failed to update queue status');
    }
  };

  return (
    <PageTransition>
      <PageHeader
        title="Live Queue Workspace"
        subtitle="Manage real-time interview lines, promote candidates, and dispatch turn alerts."
        badge={queueData?.queue ? <StatusBadge status={queueData.queue.queueStatus} pulse /> : null}
        actions={
          <div className="d-flex align-items-center gap-2">
            <label className="small fw-semibold mb-0" style={{ color: 'var(--hv-text-secondary)' }}>Job Drive:</label>
            <select
              className="form-select form-select-sm"
              style={{ minWidth: '220px' }}
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.workMode || j.role})
                </option>
              ))}
            </select>
          </div>
        }
      />

      {loading && !queueData ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : !queueData?.queue ? (
        <div className="hv-card p-5 text-center mx-auto my-4" style={{ maxWidth: '460px' }}>
          <div
            className="hv-icon-box mx-auto mb-3"
            style={{ width: '52px', height: '52px', backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}
          >
            <FiGrid size={22} />
          </div>
          <h4 className="fw-bold mb-1">No Active Queue Session</h4>
          <p className="small mb-4" style={{ color: 'var(--hv-text-secondary)' }}>
            Start a live interview drive to enroll all applicants for the selected job opening.
          </p>
          <div className="d-flex flex-column gap-3 text-start">
            <div>
              <label className="form-label">Allocated Venue / Room</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Lab 2B, First Floor"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-primary w-100 py-2.5" onClick={handleStartSession}>
              <FiPlay size={15} /> Start Live Placement Drive
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-lg-8">
