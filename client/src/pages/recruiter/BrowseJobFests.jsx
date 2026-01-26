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
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-muted">Why do you want to hire at this specific JobFest? *</label>
                  <textarea 
                    className="form-control" 
                    rows="3" 
                    placeholder="Describe your goals and hiring requirements..."
                    value={reason} 
                    onChange={(e) => setReason(e.target.value)} 
                    required 
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <label className="form-label small fw-semibold text-muted mb-0">Hiring Roles Intended to Offer *</label>
                    <button type="button" className="btn btn-sm btn-link text-primary p-0 text-decoration-none fw-semibold" onClick={handleAddRole}>+ Add Role</button>
                  </div>
                  
                  {rolesOffered.map((role, idx) => (
                    <div className="row g-2 align-items-center mb-2" key={idx}>
                      <div className="col-md-5">
                        <input 
                          type="text" 
                          className="form-control form-control-sm" 
                          placeholder="e.g. Software Engineer" 
                          value={role.title}
                          onChange={(e) => handleRoleChange(idx, 'title', e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <input 
                          type="text" 
                          className="form-control form-control-sm" 
                          placeholder="e.g. 8-10 LPA" 
                          value={role.package}
                          onChange={(e) => handleRoleChange(idx, 'package', e.target.value)}
                        />
                      </div>
                      <div className="col-md-2">
                        <input 
                          type="number" 
                          className="form-control form-control-sm" 
                          placeholder="1"
                          value={role.vacancies}
                          onChange={(e) => handleRoleChange(idx, 'vacancies', parseInt(e.target.value) || 1)}
                          min="1"
                          required
                        />
                      </div>
                      <div className="col-md-1 text-end">
                        {rolesOffered.length > 1 && (
                          <button type="button" className="btn btn-link text-danger p-0" onClick={() => handleRemoveRole(idx)}>&times;</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-muted">Additional Verification Docs (PDF/Image)</label>
                  <input type="file" className="form-control form-control-sm" accept="application/pdf,image/*" onChange={handleDocUpload} />
                </div>

                <div className="d-grid mt-4">
                  <button type="submit" className="btn btn-primary d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Participation Request'} <FiSend />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      ) : activeTab === 'browse' ? (
        /* Open JobFests List */
        jobFests.length === 0 ? (
          <div className="text-center py-5 bg-white shadow-sm rounded-4 p-5">
            <FiCalendar size={50} className="text-muted mb-3" />
            <h5 className="fw-bold text-dark">No Open JobFests Available</h5>
            <p className="text-muted max-width-500 mx-auto">There are no live JobFest drives currently accepting company applications. Check back later!</p>
          </div>
        ) : (
          <div className="row g-4">
            {jobFests.map(jf => (
              <div className="col-md-6 col-lg-4" key={jf._id}>
                <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden hover-lift flex-column justify-content-between d-flex">
                  <div style={{ height: '120px', backgroundColor: 'var(--hv-elevated)' }}>
                    {jf.coverBannerUrl ? (
                      <img src={jf.coverBannerUrl} alt={jf.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div className="d-flex align-items-center justify-content-center h-100 text-muted small fw-bold">
                        Hirovate Host Event
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 flex-grow-1">
                    <h5 className="fw-bold text-dark mb-1 text-truncate">{jf.title}</h5>
                    <span className="badge bg-light text-dark border small mb-3">{jf.category}</span>
                    
                    <div className="d-flex align-items-center gap-2 text-muted small mb-2">
                      <FiCalendar size={14} />
                      <span>{new Date(jf.startDate).toLocaleDateString()} to {new Date(jf.endDate).toLocaleDateString()}</span>
                    </div>

                    <div className="d-flex align-items-center gap-2 text-muted small mb-3">
                      <FiMapPin size={14} />
                      <span className="text-truncate">{jf.venueName}, {jf.city}</span>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button className="btn btn-outline-primary w-100 fw-semibold" onClick={() => setSelectedJf(jf)}>
                      Apply to Participate
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* My Applications Tracker */
        applications.length === 0 ? (
          <div className="text-center py-5 bg-white shadow-sm rounded-4 p-5">
            <FiAlertCircle size={50} className="text-muted mb-3" />
            <h5 className="fw-bold text-dark">No Applications Found</h5>
            <p className="text-muted max-width-500 mx-auto">You have not submitted participation applications for any JobFests yet.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>JobFest</th>
                  <th>Venue</th>
                  <th>Dates</th>
                  <th>Intended Roles</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app._id}>
                    <td className="fw-semibold">{app.jobFest?.title}</td>
                    <td>{app.jobFest?.venueName}</td>
                    <td className="small">{app.jobFest?.startDate ? new Date(app.jobFest.startDate).toLocaleDateString() : ''}</td>
                    <td>
                      {app.rolesOffered?.map(r => r.title).join(', ')}
                    </td>
                    <td>
                      {getStatusBadge(app.status)}
                      {app.status === 'rejected' && app.rejectionReason && (
                        <p className="mb-0 text-danger mt-1 small">Reason: {app.rejectionReason}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};

export default BrowseJobFests;
