import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import CreateJobFestWizard from './CreateJobFestWizard';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  FiCalendar, FiMapPin, FiUsers, FiClock, FiPlus, FiAlertCircle, FiTrash2, 
  FiEdit, FiFileText, FiCheck, FiX, FiCheckCircle, FiChevronRight, FiDownload, FiActivity
} from 'react-icons/fi';

import { useTheme } from '../../context/useTheme';

const MyJobFests = () => {
  const { chartColors } = useTheme();
  const COLORS = chartColors.palette;
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobFests, setJobFests] = useState([]);
  const [selectedJobFest, setSelectedJobFest] = useState(null);
  const [activeTab, setActiveTab] = useState('details');
  const [showWizard, setShowWizard] = useState(false);
  const [editingJobFest, setEditingJobFest] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tabs Sub-states
  const [companyApps, setCompanyApps] = useState([]);
  const [approvedCompanies, setApprovedCompanies] = useState([]);
  const [students, setStudents] = useState([]);
  const [queues, setQueues] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [studentSearch, setStudentSearch] = useState('');

  const [profileStatus, setProfileStatus] = useState('pending');

  const fetchJobFests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/organizer/jobfests');
      setJobFests(res.data.data);
      
      const profRes = await api.get('/organizer/profile');
      setProfileStatus(profRes.data.data.status);
      
      // If a specific JobFest was selected, refresh its details too
      if (selectedJobFest) {
        const found = res.data.data.find(jf => jf._id === selectedJobFest._id);
        if (found) setSelectedJobFest(found);
      }
    } catch (error) {
      toast.error('Failed to load JobFests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobFests();
  }, []);

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'create') {
      if (profileStatus === 'approved') {
        setShowWizard(true);
      } else if (profileStatus !== 'pending') { 
        // Wait until profile is fetched to warn
        toast.warning('Your organization profile must be approved by Super Admin before you can create JobFests.');
        setSearchParams({});
      }
    }
  }, [searchParams, profileStatus]);

  const handleNewJobFestClick = () => {
    if (profileStatus !== 'approved') {
      return toast.warning('Your organization profile must be approved by Super Admin before you can create JobFests.');
    }
    setShowWizard(true);
  };

  // Load selected JobFest tab data
  useEffect(() => {
    if (!selectedJobFest) return;
    
    const loadTabDetails = async () => {
      try {
        if (activeTab === 'applications') {
          const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/applications`);
          setCompanyApps(res.data.data);
        } else if (activeTab === 'companies') {
          const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/companies`);
          setApprovedCompanies(res.data.data);
        } else if (activeTab === 'students') {
          const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/students`);
          setStudents(res.data.data);
        } else if (activeTab === 'queues') {
          const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/queue-monitor`);
          setQueues(res.data.data);
        } else if (activeTab === 'analytics') {
          const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/analytics`);
          setAnalytics(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching tab data', error);
      }
    };

    loadTabDetails();
  }, [selectedJobFest, activeTab]);

  const handleDeleteJobFest = async (id) => {
    if (!window.confirm('Are you sure you want to delete this JobFest? This action is irreversible.')) return;
    try {
      await api.delete(`/organizer/jobfests/${id}`);
      toast.success('JobFest deleted');
      setSelectedJobFest(null);
      fetchJobFests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete JobFest');
    }
  };

  const handleApproveCompany = async (appId) => {
    try {
      await api.put(`/organizer/applications/${appId}/status`, { status: 'approved' });
      toast.success('Recruiter approved for JobFest!');
      // reload applications
      const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/applications`);
      setCompanyApps(res.data.data);
    } catch (error) {
      toast.error('Failed to approve recruiter');
    }
  };

  const handleRejectCompany = async (appId) => {
    const reason = window.prompt('Please provide a reason for declining this recruiter:');
    if (reason === null) return; // cancel
    try {
      await api.put(`/organizer/applications/${appId}/status`, { status: 'rejected', rejectionReason: reason });
      toast.success('Recruiter application declined');
      // reload applications
      const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/applications`);
      setCompanyApps(res.data.data);
    } catch (error) {
      toast.error('Failed to decline application');
    }
  };

  const handleRemoveCompany = async (appId) => {
    const reason = window.prompt('Enter reason for removing this company from the event:');
    if (reason === null) return;
    try {
      await api.put(`/organizer/applications/${appId}/remove`, { reason });
      toast.success('Company removed from JobFest');
      // reload companies list
      const res = await api.get(`/organizer/jobfests/${selectedJobFest._id}/companies`);
      setApprovedCompanies(res.data.data);
    } catch (error) {
      toast.error('Failed to remove company');
    }
  };

  const exportStudentsToCSV = () => {
    if (students.length === 0) return toast.info('No students to export');
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Student Name,Email,Course,Graduation Year,Resume Score,Applied Roles Count\n";
    
    students.forEach(reg => {
      const name = reg.student?.name || '';
      const email = reg.student?.email || '';
      const course = reg.profile?.courseName || '';
      const year = reg.profile?.courseGrade || '';
      const score = reg.profile?.resumeScore || 0;
      const count = reg.appliedCount || 0;
      csvContent += `"${name}","${email}","${course}","${year}",${score},${count}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedJobFest.title.replace(/\s+/g, '_')}_Student_Registry.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Student registry downloaded successfully!');
  };

  const filteredJobFests = jobFests.filter(jf => {
    if (statusFilter === 'All') return true;
    return jf.status === statusFilter;
  });

  const filteredStudents = students.filter(reg => {
    const s = studentSearch.toLowerCase();
    const name = (reg.student?.name || '').toLowerCase();
    const email = (reg.student?.email || '').toLowerCase();
    const course = (reg.profile?.courseName || '').toLowerCase();
    return name.includes(s) || email.includes(s) || course.includes(s);
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Live': return 'bg-success text-white';
      case 'Pending Approval': return 'bg-warning text-dark';
      case 'Draft': return 'bg-secondary text-white';
      case 'Completed': return 'bg-info text-white';
      case 'Cancelled': return 'bg-danger text-white';
      default: return 'bg-dark text-white';
    }
  };

  return (
    <div className="container py-4">
      {/* 1. Show Form Wizard for Create/Edit */}
      {showWizard ? (
        <CreateJobFestWizard 
          jobFest={editingJobFest}
          onCancel={() => {
            setShowWizard(false);
            setEditingJobFest(null);
            setSearchParams({});
          }}
          onSuccess={() => {
            setShowWizard(false);
            setEditingJobFest(null);
            setSearchParams({});
            fetchJobFests();
          }}
        />
      ) : selectedJobFest ? (
        /* 2. Show Detail Tabbed Panel */
        <div>
          {/* Header Row */}
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div>
              <button className="btn btn-sm btn-outline-secondary mb-2" onClick={() => setSelectedJobFest(null)}>
                &larr; Back to Listings
              </button>
              <div className="d-flex align-items-center gap-2">
                <h3 className="fw-bold text-main mb-0">{selectedJobFest.title}</h3>
                <span className={`badge ${getStatusBadgeClass(selectedJobFest.status)} px-2 py-1 small rounded-pill`}>
                  {selectedJobFest.status}
                </span>
              </div>
              <p className="text-muted mb-0 small">{selectedJobFest.category} &bull; {selectedJobFest.venueName}</p>
            </div>
            
            <div className="d-flex gap-2">
              {(selectedJobFest.status === 'Draft' || selectedJobFest.status === 'Pending Approval') && (
                <button 
                  className="btn btn-outline-primary d-flex align-items-center gap-2"
                  onClick={() => {
                    setEditingJobFest(selectedJobFest);
                    setShowWizard(true);
                  }}
                >
                  <FiEdit /> Edit Event
                </button>
              )}
              {selectedJobFest.status === 'Draft' && (
                <button 
                  className="btn btn-outline-danger d-flex align-items-center gap-2"
                  onClick={() => handleDeleteJobFest(selectedJobFest._id)}
                >
                  <FiTrash2 /> Delete
                </button>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white border-0 p-0">
              <ul className="nav nav-tabs px-3 pt-2">
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'details' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('details')}>
                    General Info
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'applications' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('applications')}>
                    Recruiter Applications
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'companies' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('companies')}>
                    Approved Recruiters
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'students' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('students')}>
                    Student Registry
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'queues' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('queues')}>
                    <span className="d-flex align-items-center gap-2"><FiActivity /> Live Queue Monitor</span>
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link border-0 px-4 py-3 fw-semibold ${activeTab === 'analytics' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} onClick={() => setActiveTab('analytics')}>
                    Analytics Reports
                  </button>
                </li>
              </ul>
            </div>

            {/* Tab Contents */}
            <div className="card-body p-4">
              <AnimatePresence mode="wait">
                {activeTab === 'details' && (
                  <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="row g-4">
                      <div className="col-lg-8">
                        <h5 className="fw-bold text-dark mb-3">Event Description</h5>
                        <p className="text-muted leading-relaxed" style={{ whiteSpace: 'pre-wrap' }}>
                          {selectedJobFest.description}
                        </p>

                        <h5 className="fw-bold text-dark mt-4 mb-3">Venue & Mode Details</h5>
                        <div className="card bg-light border-0 p-3 mb-3">
                          <p className="mb-2"><strong>Venue Name:</strong> {selectedJobFest.venueName}</p>
                          <p className="mb-2"><strong>Mode:</strong> {selectedJobFest.mode}</p>
                          <p className="mb-0"><strong>Full Address:</strong> {selectedJobFest.address}, {selectedJobFest.city}, {selectedJobFest.state}</p>
                        </div>
                      </div>

                      <div className="col-lg-4">
                        <div className="card border p-3">
                          <h6 className="fw-bold mb-3">Eligibility Details</h6>
                          <p className="mb-2 small"><strong>Courses:</strong> {selectedJobFest.eligibility?.courses?.join(', ') || 'Any'}</p>
                          <p className="mb-2 small"><strong>Graduation Years:</strong> {selectedJobFest.eligibility?.years?.join(', ') || 'Any'}</p>
                          <p className="mb-0 small"><strong>Min Criteria:</strong> {selectedJobFest.eligibility?.minCriteria || 'None'}</p>
                        </div>

                        <div className="card border p-3 mt-3">
                          <h6 className="fw-bold mb-3">Event Limits & Fee Settings</h6>
                          <p className="mb-2 small"><strong>Max Candidate Capacity:</strong> {selectedJobFest.capacity?.maxStudents || 500}</p>
                          <p className="mb-2 small"><strong>Max Recruiter Capacity:</strong> {selectedJobFest.capacity?.maxCompanies || 50}</p>
                          <p className="mb-2 small"><strong>Company Fee:</strong> {selectedJobFest.companySettings?.feeAmount > 0 ? `${selectedJobFest.companySettings?.feeAmount} USD` : 'Free'}</p>
                          <p className="mb-0 small"><strong>Deadline for Recruiter Signup:</strong> {selectedJobFest.companySettings?.deadline ? new Date(selectedJobFest.companySettings.deadline).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'applications' && (
                  <motion.div key="applications" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <h5 className="fw-bold text-dark mb-4">Pending Recruiter Signups</h5>
                    
                    {companyApps.length === 0 ? (
                      <div className="text-center py-5 text-muted bg-light rounded-3">
                        <FiAlertCircle size={40} className="mb-3" />
                        <p className="mb-0">No companies have applied to participate yet.</p>
                      </div>
                    ) : (
                      <div className="row g-3">
                        {companyApps.map(app => (
                          <div className="col-12" key={app._id}>
                            <div className="card p-3 border shadow-sm">
                              <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                                <div className="d-flex gap-3">
                                  {app.company?.logoUrl ? (
                                    <img src={app.company.logoUrl} alt="Logo" style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} />
                                  ) : (
                                    <span className="p-3 bg-light rounded text-muted font-weight-bold">Co</span>
                                  )}
                                  <div>
                                    <h6 className="fw-bold mb-1">{app.company?.companyName}</h6>
                                    <p className="text-muted small mb-1">Industry: {app.company?.industry} &bull; Size: {app.company?.companySize || 'N/A'}</p>
                                    <p className="small mb-2"><strong>Reason for participating:</strong> {app.reason}</p>
                                    
                                    <div className="mt-2">
                                      <span className="text-muted small d-block"><strong>Proposed Roles Offered:</strong></span>
                                      {app.rolesOffered?.map((r, i) => (
                                        <span key={i} className="badge bg-light text-dark border me-1 small">
                                          {r.title} ({r.package || 'N/A'}, {r.vacancies} openings)
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="d-flex flex-row flex-md-column justify-content-end gap-2 align-self-start">
                                  {app.status === 'pending' ? (
                                    <>
                                      <button className="btn btn-sm btn-success d-flex align-items-center gap-1" onClick={() => handleApproveCompany(app._id)}>
                                        <FiCheck /> Approve
                                      </button>
                                      <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={() => handleRejectCompany(app._id)}>
                                        <FiX /> Decline
                                      </button>
                                    </>
                                  ) : (
                                    <span className={`badge ${app.status === 'approved' ? 'bg-success' : 'bg-danger'} px-3 py-2 small`}>
                                      {app.status.toUpperCase()}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'companies' && (
                  <motion.div key="companies" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <h5 className="fw-bold text-dark mb-4">Approved Participating Companies</h5>

                    {approvedCompanies.length === 0 ? (
                      <div className="text-center py-5 text-muted bg-light rounded-3">
                        <FiAlertCircle size={40} className="mb-3" />
                        <p className="mb-0">No approved companies yet.</p>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table className="table align-middle">
                          <thead className="table-light">
                            <tr>
                              <th>Company</th>
                              <th>Industry</th>
                              <th>Roles Offered</th>
                              <th>Openings</th>
                              <th>Queue Status</th>
                              <th className="text-end">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {approvedCompanies.map(app => {
                              const totalOpenings = app.rolesOffered?.reduce((sum, r) => sum + (r.vacancies || 0), 0) || 0;
                              return (
                                <tr key={app._id}>
                                  <td>
                                    <div className="d-flex align-items-center gap-2">
                                      {app.company?.logoUrl && (
                                        <img src={app.company.logoUrl} alt="Logo" style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px' }} />
                                      )}
                                      <span className="fw-semibold">{app.company?.companyName}</span>
                                    </div>
                                  </td>
                                  <td>{app.company?.industry}</td>
                                  <td>
                                    {app.rolesOffered?.map(r => r.title).join(', ')}
                                  </td>
                                  <td>{totalOpenings}</td>
                                  <td>
                                    <span className={`badge rounded-pill ${app.queueStatus === 'In Progress' ? 'bg-success' : 'bg-secondary'}`}>
                                      {app.queueStatus}
                                    </span>
                                  </td>
                                  <td className="text-end">
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleRemoveCompany(app._id)}>
                                      Remove
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'students' && (
                  <motion.div key="students" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
                      <h5 className="fw-bold text-dark mb-0">Student Registry</h5>
                      <div className="d-flex gap-2">
                        <input 
                          type="text" 
                          className="form-control form-control-sm" 
                          placeholder="Search student..." 
                          value={studentSearch} 
                          onChange={(e) => setStudentSearch(e.target.value)}
                          style={{ maxWidth: '220px' }}
                        />
                        <button className="btn btn-sm btn-outline-primary d-flex align-items-center gap-2" onClick={exportStudentsToCSV}>
                          <FiDownload /> Export CSV
                        </button>
                      </div>
                    </div>

                    {filteredStudents.length === 0 ? (
                      <div className="text-center py-5 text-muted bg-light rounded-3">
                        <FiAlertCircle size={40} className="mb-3" />
                        <p className="mb-0">No registered students matched your filters.</p>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table className="table align-middle">
                          <thead className="table-light">
                            <tr>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Course</th>
                              <th>Year</th>
                              <th>Resume Score</th>
                              <th>Job Applications</th>
                              <th>Registration Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStudents.map(reg => (
                              <tr key={reg._id}>
                                <td className="fw-semibold">{reg.student?.name}</td>
                                <td>{reg.student?.email}</td>
                                <td>{reg.profile?.courseName || 'N/A'}</td>
                                <td>{reg.profile?.courseGrade || 'N/A'}</td>
                                <td>
                                  <span className="badge bg-light text-dark border">
                                    {reg.profile?.resumeScore || 0}
                                  </span>
                                </td>
                                <td>{reg.appliedCount || 0}</td>
                                <td className="small text-muted">{new Date(reg.registrationDate).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'queues' && (
                  <motion.div key="queues" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <h5 className="fw-bold text-dark mb-4">Live Queue Dashboard</h5>
                    
                    {queues.length === 0 ? (
                      <div className="text-center py-5 text-muted bg-light rounded-3">
                        <FiAlertCircle size={40} className="mb-3" />
                        <p className="mb-0">No interview rooms are currently active for this event.</p>
                      </div>
                    ) : (
                      <div className="row g-3">
                        {queues.map((q, idx) => (
                          <div className="col-md-6 col-lg-4" key={idx}>
                            <div className="card p-3 border shadow-sm h-100">
                              <div className="d-flex align-items-center gap-2 mb-3">
                                {q.logoUrl && (
                                  <img src={q.logoUrl} alt="Logo" style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px' }} />
                                )}
                                <h6 className="fw-bold mb-0 flex-grow-1 text-truncate">{q.companyName}</h6>
                                <span className={`badge rounded-pill bg-opacity-10 text-success bg-success`}>
                                  {q.status}
                                </span>
                              </div>
                              <p className="text-muted small mb-2"><strong>Role:</strong> {q.jobTitle}</p>
                              <p className="text-muted small mb-2"><strong>Venue Room:</strong> {q.venue}</p>

                              <div className="bg-light p-2 rounded mb-3 small">
                                <strong>Current Candidate:</strong>
                                <p className="mb-0 mt-1 fw-bold text-primary">
                                  {q.currentCandidate ? `${q.currentCandidate.name} (Position #${q.currentCandidate.position})` : 'None / In transition'}
                                </p>
                              </div>

                              <div className="d-flex justify-content-between small text-muted">
                                <span>Waiting: <strong>{q.remainingCount}</strong></span>
                                <span>Completed: <strong>{q.completedCount}</strong></span>
                                <span>Est. Wait: <strong>{q.estimatedWaitTime}m</strong></span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'analytics' && (
                  <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <h5 className="fw-bold text-dark mb-4">Event Yield Reports</h5>

                    {analytics ? (
                      <div className="row g-4">
                        {/* 1. Registration Trend Line Chart */}
                        <div className="col-md-8">
                          <div className="card border p-3">
                            <h6 className="fw-bold mb-3 small">Daily Registration Speed (Student Registry)</h6>
                            <div style={{ width: '100%', height: 260 }}>
                              <ResponsiveContainer>
                                <LineChart data={analytics.registrationTrend}>
                                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                                  <XAxis dataKey="date" stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                                  <YAxis stroke={chartColors.text} tick={{ fontSize: 11, fill: chartColors.text }} />
                                  <Tooltip contentStyle={{ backgroundColor: chartColors.elevated, border: `1px solid ${chartColors.grid}`, borderRadius: '10px', color: chartColors.textPrimary }} />
                                  <Legend />
                                  <Line type="monotone" dataKey="count" stroke={chartColors.accent} strokeWidth={2.5} activeDot={{ r: 6 }} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </div>

                        {/* 2. Industry Mix Pie Chart */}
                        <div className="col-md-4">
                          <div className="card border p-3">
                            <h6 className="fw-bold mb-3 small">Recruiter Industry Mix</h6>
                            <div style={{ width: '100%', height: 260 }}>
                              <ResponsiveContainer>
                                <PieChart>
                                  <Pie
                                    data={analytics.industryMix}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                    outerRadius={75}
                                    fill={chartColors.accent}
                                    dataKey="value"
                                  >
                                    {analytics.industryMix.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                  </Pie>
                                  <Tooltip contentStyle={{ backgroundColor: chartColors.elevated, border: `1px solid ${chartColors.grid}`, borderRadius: '10px', color: chartColors.textPrimary }} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </div>

                        {/* 3. Central ATS metrics */}
                        <div className="col-12">
                          <div className="card border p-4">
                            <h6 className="fw-bold mb-4">Event Funnel Yield Stats</h6>
                            <div className="row text-center">
                              <div className="col-md-3 mb-3 mb-md-0 border-end">
                                <h3 className="fw-bold text-primary">{analytics.recruitmentStats?.totalApps || 0}</h3>
                                <span className="text-muted small">Total Applications submitted</span>
                              </div>
                              <div className="col-md-3 mb-3 mb-md-0 border-end">
                                <h3 className="fw-bold text-success">{analytics.recruitmentStats?.selections || 0}</h3>
                                <span className="text-muted small">Selections / Placed Offers</span>
                              </div>
                              <div className="col-md-3 mb-3 mb-md-0 border-end">
                                <h3 className="fw-bold text-warning">{analytics.recruitmentStats?.scheduled || 0}</h3>
                                <span className="text-muted small">Interviews Scheduled</span>
                              </div>
                              <div className="col-md-3">
                                <h3 className="fw-bold text-danger">{analytics.recruitmentStats?.rejections || 0}</h3>
                                <span className="text-muted small">Declined / Rejections</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-5 text-muted bg-light rounded">
                        <p className="mb-0">Loading charts...</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : (
        /* 3. Standard JobFests Listing */
        <div>
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
            <div>
              <h2 className="fw-bold text-main mb-1">My JobFests</h2>
              <p className="text-muted mb-0">Browse and manage all physical/hybrid recruitment drives organized by you.</p>
            </div>
            
            <div className="d-flex gap-2">
              <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '160px' }}>
                <option value="All">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Live">Live</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              
              <button className="btn btn-primary d-flex align-items-center gap-2 py-2 px-3 fw-semibold" onClick={handleNewJobFestClick}>
                <FiPlus /> New JobFest
              </button>
            </div>
          </div>

          {filteredJobFests.length === 0 ? (
            <div className="text-center py-5 bg-white shadow-sm rounded-4 p-5">
              <FiCalendar size={50} className="text-muted mb-3" />
              <h5 className="fw-bold text-dark">No JobFests Found</h5>
              <p className="text-muted max-width-500 mx-auto">Create your first JobFest to start listing recruiters and student placement drives on Hirovate.</p>
              <button className="btn btn-primary mt-3" onClick={handleNewJobFestClick}>Create New JobFest</button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredJobFests.map(jf => (
                <div className="col-md-6 col-lg-4" key={jf._id}>
                  <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden hover-lift flex-column justify-content-between d-flex">
                    {/* Banner */}
                    <div style={{ height: '140px', backgroundColor: 'var(--hv-elevated)', position: 'relative' }}>
                      {jf.coverBannerUrl ? (
                        <img src={jf.coverBannerUrl} alt={jf.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div className="d-flex align-items-center justify-content-center h-100 text-muted small fw-bold">
                          Hirovate JobFest Event
                        </div>
                      )}
                      <span className={`badge ${getStatusBadgeClass(jf.status)} px-3 py-2 small rounded-pill`} style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 5 }}>
                        {jf.status}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-4 flex-grow-1">
                      <h5 className="fw-bold text-dark mb-1 text-truncate" title={jf.title}>{jf.title}</h5>
                      <span className="badge bg-light text-dark border small mb-3">{jf.category}</span>
                      
                      <div className="d-flex align-items-center gap-2 text-muted small mb-2">
                        <FiCalendar size={14} />
                        <span>{new Date(jf.startDate).toLocaleDateString()} to {new Date(jf.endDate).toLocaleDateString()}</span>
                      </div>

                      <div className="d-flex align-items-center gap-2 text-muted small mb-3">
                        <FiMapPin size={14} />
                        <span className="text-truncate">{jf.venueName}, {jf.city}</span>
                      </div>

                      {/* Stat summary pills */}
                      <div className="d-flex gap-3 pt-3 border-top text-muted small">
                        <span>Companies: <strong>{jf.companiesCount || 0}</strong></span>
                        <span>Students: <strong>{jf.studentsCount || 0}</strong></span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 pt-0">
                      <button className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2" onClick={() => setSelectedJobFest(jf)}>
                        Manage Event <FiChevronRight />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyJobFests;
