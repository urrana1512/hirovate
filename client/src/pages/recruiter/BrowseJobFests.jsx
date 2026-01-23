import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiCalendar, FiMapPin, FiUsers, FiClock, FiPlus, FiAlertCircle, FiCheck, FiSend, FiFileText } from 'react-icons/fi';

const BrowseJobFests = () => {
  const [jobFests, setJobFests] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedJf, setSelectedJf] = useState(null);
  const [loading, setLoading] = useState(true);

  // Application form state
  const [reason, setReason] = useState('');
  const [rolesOffered, setRolesOffered] = useState([{ title: '', package: '', vacancies: 1 }]);
  const [verificationDocsUrl, setVerificationDocsUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'browse') {
        const res = await api.get('/recruiter/jobfests/browse');
        setJobFests(res.data.data);
      } else {
        const res = await api.get('/recruiter/jobfests/applications');
        setApplications(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load JobFests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleDocUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      return toast.error('Document size must be under 1MB!');
    }
    const reader = new FileReader();
    reader.onload = () => {
      setVerificationDocsUrl(reader.result);
      toast.success('Document uploaded!');
    };
    reader.readAsDataURL(file);
  };

  const handleAddRole = () => {
    setRolesOffered([...rolesOffered, { title: '', package: '', vacancies: 1 }]);
  };

  const handleRemoveRole = (idx) => {
    setRolesOffered(rolesOffered.filter((_, i) => i !== idx));
  };

  const handleRoleChange = (idx, field, val) => {
    const list = [...rolesOffered];
    list[idx][field] = val;
    setRolesOffered(list);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!reason) return toast.error('Please specify why you want to participate');
    if (rolesOffered.some(r => !r.title || !r.vacancies)) {
      return toast.error('Please complete all roles details');
    }

    setSubmitting(true);
    try {
      await api.post('/recruiter/jobfests/apply', {
        jobFestId: selectedJf._id,
        reason,
        rolesOffered,
        verificationDocsUrl
      });
      toast.success('Application submitted for Organizer review!');
      setSelectedJf(null);
      setReason('');
      setRolesOffered([{ title: '', package: '', vacancies: 1 }]);
      setVerificationDocsUrl('');
      setActiveTab('tracker');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved': return <span className="badge bg-success rounded-pill px-2 py-1 small">Approved</span>;
      case 'rejected': return <span className="badge bg-danger rounded-pill px-2 py-1 small">Rejected</span>;
      default: return <span className="badge bg-warning text-dark rounded-pill px-2 py-1 small">Pending</span>;
    }
  };

  return (
    <div className="container py-4">
      {/* Header and Toggle Navigation */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold text-main mb-1">Browse JobFests</h2>
          <p className="text-muted mb-0">Discover physical placement drives and apply to participate as a recruiter.</p>
        </div>
        <div className="btn-group shadow-sm">
          <button className={`btn btn-sm ${activeTab === 'browse' ? 'btn-primary' : 'btn-light text-muted'}`} onClick={() => { setActiveTab('browse'); setSelectedJf(null); }}>
            Browse Drives
          </button>
          <button className={`btn btn-sm ${activeTab === 'tracker' ? 'btn-primary' : 'btn-light text-muted'}`} onClick={() => { setActiveTab('tracker'); setSelectedJf(null); }}>
            My Applications
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : selectedJf ? (
        /* Application Submission Details & Form */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="row">
          <div className="col-lg-6 mb-4">
            <div className="premium-card p-4 h-100">
              <button className="btn btn-sm btn-outline-secondary mb-3" onClick={() => setSelectedJf(null)}>&larr; Back to open list</button>
              <h4 className="fw-bold text-dark mb-2">{selectedJf.title}</h4>
              <span className="badge bg-light text-dark border small mb-3">{selectedJf.category}</span>
              
              <div className="bg-light p-3 rounded-3 small mb-3">
                <p className="mb-2 d-flex align-items-center gap-2"><FiCalendar /> <strong>Dates:</strong> {new Date(selectedJf.startDate).toLocaleDateString()} to {new Date(selectedJf.endDate).toLocaleDateString()}</p>
                <p className="mb-2 d-flex align-items-center gap-2"><FiMapPin /> <strong>Venue:</strong> {selectedJf.venueName}</p>
                <p className="mb-0"><strong>Address:</strong> {selectedJf.address}, {selectedJf.city}, {selectedJf.state}</p>
              </div>

              <p className="text-muted leading-relaxed small mb-3">{selectedJf.description}</p>

              <div className="card p-3 border mb-3">
                <h6 className="fw-bold mb-2 small text-muted">Eligibility Filters</h6>
                <p className="mb-1 small"><strong>Courses:</strong> {selectedJf.eligibility?.courses?.join(', ') || 'Any'}</p>
                <p className="mb-1 small"><strong>Graduation Years:</strong> {selectedJf.eligibility?.years?.join(', ') || 'Any'}</p>
                <p className="mb-0 small"><strong>Min Criteria:</strong> {selectedJf.eligibility?.minCriteria || 'None'}</p>
              </div>

              <div className="card p-3 border">
                <h6 className="fw-bold mb-2 small text-muted">What Organizer offers to you:</h6>
                <div className="d-flex flex-wrap gap-2">
                  {selectedJf.companySettings?.offerings?.map((off, idx) => (
                    <span key={idx} className="badge bg-info bg-opacity-10 text-info border-info border small px-2 py-1">{off}</span>
                  ))}
                  {(!selectedJf.companySettings?.offerings || selectedJf.companySettings.offerings.length === 0) && (
                    <span className="text-muted small">Standard booth space</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6 mb-4">
            <div className="premium-card p-4 h-100">
              <h5 className="fw-bold text-main mb-4">Participation Application Form</h5>
              <form onSubmit={handleSubmitApplication}>
