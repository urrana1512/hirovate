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
