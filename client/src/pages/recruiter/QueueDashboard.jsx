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
            {/* Active Interviewing Candidate Card */}
            <div className="hv-card p-4 mb-3 text-start" style={{ borderLeft: '3px solid var(--hv-accent)' }}>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <StatusBadge
                  status={queueData.queue.queueStatus === 'active' ? 'current' : queueData.queue.queueStatus}
                  pulse={queueData.queue.queueStatus === 'active'}
                  label={queueData.queue.queueStatus === 'active' ? 'Live Interview Desk' : 'Queue Paused'}
                />
                {queueData.queue.queueStatus === 'active' ? (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => handleToggleQueue('paused')}>
                    <FiPause size={13} /> Pause Line
                  </button>
                ) : (
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => handleToggleQueue('active')}>
                    <FiPlay size={13} /> Resume Line
                  </button>
                )}
              </div>

              {queueData.queue.currentCandidate ? (
                <div className="row align-items-center g-3">
                  <div className="col-md-7">
                    <h4 className="fw-bold mb-1">{queueData.queue.currentCandidate.student?.name}</h4>
                    <p className="small font-mono mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                      {queueData.queue.currentCandidate.student?.email}
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-4">
                      <span className="badge rounded-pill px-2.5 py-1.5 font-mono" style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}>
                        CGPA: {queueData.queue.currentCandidate.studentProfile?.cgpa || '8.5'}
                      </span>
                      <span className="badge rounded-pill px-2.5 py-1.5" style={{ backgroundColor: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' }}>
                        Grade: {queueData.queue.currentCandidate.studentProfile?.courseGrade || 'A+'}
                      </span>
                      <span className="badge rounded-pill px-2.5 py-1.5" style={{ backgroundColor: 'var(--hv-info-soft)', color: 'var(--hv-info)' }}>
                        {queueData.queue.currentCandidate.studentProfile?.courseName || 'Fullstack'}
                      </span>
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                      <button type="button" className="btn btn-primary" onClick={handleNextCandidate}>
                        <FiUserCheck size={15} /> Complete &amp; Call Next
                      </button>
                      <button type="button" className="btn btn-outline-danger" onClick={handleMarkAbsent}>
                        <FiUserMinus size={15} /> Mark Absent
                      </button>
                    </div>
                  </div>

                  <div className="col-md-5 text-center border-start">
                    <FiClock size={28} className="mb-2" style={{ color: 'var(--hv-accent)' }} />
                    <span className="small d-block" style={{ color: 'var(--hv-text-secondary)' }}>
                      Estimated Queue Wait
                    </span>
                    <h4 className="fw-bold font-mono mb-0" style={{ color: 'var(--hv-accent)' }}>
                      {queueData.queue.estimatedWaitTime} Min
                    </h4>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <FiUsers size={34} className="mb-2" style={{ color: 'var(--hv-text-secondary)' }} />
                  <h6 className="fw-bold mb-1">Queue Active — Ready for First Candidate</h6>
                  <p className="small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                    Call the first waiting applicant into the interview room.
                  </p>
                  <button type="button" className="btn btn-primary" onClick={handleNextCandidate}>
                    <FiUserCheck size={15} /> Call First Applicant
                  </button>
                </div>
              )}
            </div>

            {/* Mini Analytics */}
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <StatCard title="Remaining Queue" value={queueData.analytics.totalWaiting} icon={<FiUsers size={17} />} tone="accent" />
              </div>
              <div className="col-md-4">
                <StatCard title="Completed" value={queueData.analytics.totalInterviewed} icon={<FiCheckCircle size={17} />} tone="secondary" />
              </div>
              <div className="col-md-4">
                <StatCard title="Completion Ratio" value={`${queueData.analytics.completionRatio}%`} icon={<FiAward size={17} />} tone="info" />
              </div>
            </div>

            {/* Lineup Table */}
            <div className="hv-card overflow-hidden text-start">
              <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center">
                <h6 className="fw-bold mb-0">Live Placement Drive Lineup</h6>
                <span className="small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>
                  {queueData.participants?.length || 0} participants
                </span>
              </div>
              {queueData.participants?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Pos</th>
                        <th>Candidate</th>
                        <th>Course / Grade</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...queueData.participants]
                        .sort((a, b) => {
                          if (a.queuePosition === 0) return 1;
                          if (b.queuePosition === 0) return -1;
                          return a.queuePosition - b.queuePosition;
                        })
                        .map((p) => (
                          <tr
                            key={p._id}
                            style={p.interviewStatus === 'current' ? { backgroundColor: 'var(--hv-accent-soft)' } : {}}
                          >
                            <td className="font-mono fw-bold">
                              {p.queuePosition > 0 ? `#${p.queuePosition}` : '—'}
                            </td>
                            <td>
                              <div className="fw-semibold">{p.student?.name}</div>
                              <div className="small font-mono" style={{ fontSize: '0.74rem', color: 'var(--hv-text-secondary)' }}>
                                {p.student?.email}
                              </div>
                            </td>
                            <td className="small">
                              <span style={{ color: 'var(--hv-text-secondary)' }}>
                                {p.studentProfile?.courseName || 'Fullstack'}
                              </span>{' '}
                              <span className="font-mono fw-semibold">
                                ({p.studentProfile?.courseGrade || 'A'})
                              </span>
                            </td>
                            <td>
                              <StatusBadge status={p.interviewStatus} pulse={p.interviewStatus === 'current'} />
                            </td>
                            <td className="text-end">
                              {p.queuePosition === 1 ? (
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleSkipCandidate}>
                                  Delay
                                </button>
                              ) : p.interviewStatus === 'completed' ? (
                                <FiCheckCircle size={17} style={{ color: 'var(--hv-secondary)' }} />
                              ) : (
                                <span className="small" style={{ color: 'var(--hv-text-secondary)' }}>In Line</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                  No applicants in queue drive.
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="hv-card p-4 h-100 text-start">
              <h5 className="fw-bold mb-2 fs-widget">Session Dossier</h5>
              <p className="small mb-4" style={{ color: 'var(--hv-text-secondary)' }}>
                Verify candidates before advancing the queue. All state changes sync in real time via Socket.IO.
              </p>

              <div className="hv-card-elevated p-3 mb-4 small">
                <div style={{ color: 'var(--hv-text-secondary)' }}>Company Host</div>
                <div className="fw-semibold mb-2">{queueData.queue.company?.companyName}</div>
                <hr className="my-2" />
                <div style={{ color: 'var(--hv-text-secondary)' }}>Drive Venue</div>
                <div className="fw-semibold d-flex align-items-center gap-1" style={{ color: 'var(--hv-accent)' }}>
                  <FiChevronRight size={14} /> {queueData.queue.venue}
                </div>
              </div>

              <div className="hv-card-elevated p-3 text-center" style={{ borderStyle: 'dashed' }}>
                <FiUsers size={22} className="mb-2" style={{ color: 'var(--hv-text-secondary)' }} />
                <h6 className="fw-bold mb-1 small">Automated Voice Broadcasts</h6>
                <p className="small mb-0" style={{ color: 'var(--hv-text-secondary)' }}>
                  Turn-near and turn-arrived alerts automatically notify candidates at positions #1 and #0.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};

export default QueueDashboard;
