import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { 
  FiCalendar, FiMapPin, FiCheckCircle, FiUsers, FiAlertCircle, 
  FiChevronRight, FiGrid, FiBriefcase, FiX, FiPrinter, FiPlus, FiTag, FiSearch 
} from 'react-icons/fi';

const BrowseJobFests = () => {
  const [jobFests, setJobFests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobFest, setSelectedJobFest] = useState(null);
  
  // Registration Form Modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollJobFest, setEnrollJobFest] = useState(null);
  const [enrollForm, setEnrollForm] = useState({
    course: 'B.Tech / B.E.',
    graduationYear: new Date().getFullYear(),
    cgpa: '',
    skills: '',
    interestTags: ''
  });

  // Enrolled Details Sub-panel
  const [activeSubTab, setActiveSubTab] = useState('icard');
  const [registrationData, setRegistrationData] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [subLoading, setSubLoading] = useState(false);
  const [companySearch, setCompanySearch] = useState('');

  const fetchJobFests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/jobfests/browse');
      setJobFests(res.data.data);
    } catch (error) {
      toast.error('Failed to load JobFests list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobFests();
  }, []);

  const handleEnrollClick = (jf) => {
    setEnrollJobFest(jf);
    setShowEnrollModal(true);
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!enrollForm.course || !enrollForm.graduationYear || !enrollForm.cgpa) {
      return toast.error('Please fill in all mandatory fields');
    }

    try {
      const payload = {
        course: enrollForm.course,
        graduationYear: parseInt(enrollForm.graduationYear),
        cgpa: parseFloat(enrollForm.cgpa),
        skills: enrollForm.skills ? enrollForm.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        interestTags: enrollForm.interestTags ? enrollForm.interestTags.split(',').map(t => t.trim()).filter(Boolean) : []
      };

      await api.post(`/student/jobfests/${enrollJobFest._id}/register`, payload);
      toast.success('Successfully enrolled in the JobFest!');
      setShowEnrollModal(false);
      
      // Reset form
      setEnrollForm({
        course: 'B.Tech / B.E.',
        graduationYear: new Date().getFullYear(),
        cgpa: '',
        skills: '',
        interestTags: ''
      });

      // Refresh listings
      await fetchJobFests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Enrollment failed');
    }
  };

  // View Enrolled Detail Dashboard
  const handleViewEnrolled = async (jf) => {
    setSelectedJobFest(jf);
    setActiveSubTab('icard');
    setSubLoading(true);
    try {
      // 1. Fetch Student Registration (with populated user info & jobfest info)
      const regRes = await api.get(`/student/jobfests/${jf._id}/registration`);
      setRegistrationData(regRes.data.data);

      // 2. Fetch Companies
      const compRes = await api.get(`/student/jobfests/${jf._id}/companies`);
      setCompanies(compRes.data.data);

      // 3. Fetch Jobs
      const jobsRes = await api.get(`/student/jobfests/${jf._id}/jobs`);
      setJobs(jobsRes.data.data);

      // 4. Fetch Student's existing Applications to highlight "Applied" status
      const appRes = await api.get('/student/applications');
      const ids = new Set(appRes.data.data.map(app => app.job?._id).filter(Boolean));
      setAppliedJobIds(ids);

    } catch (error) {
      toast.error('Failed to load event dashboard details');
      setSelectedJobFest(null);
    } finally {
      setSubLoading(false);
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      await api.post('/student/applications', { jobId });
      toast.success('Successfully applied for this job role!');
      // Update applied status locally
      setAppliedJobIds(prev => {
        const next = new Set(prev);
        next.add(jobId);
        return next;
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    }
  };

  // Print Pass Function
  const handlePrintICard = () => {
    const printContent = document.getElementById('student-icard-printable').innerHTML;
    const originalContent = document.body.innerHTML;
    
    // Create print window style
    document.body.innerHTML = `
      <html>
        <head>
          <title>JobFest Identity Pass - Print</title>
          <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
          <style>
            body { font-family: 'Inter', sans-serif; background: #fff; color: #000; padding: 20px; }
            .print-badge-card { border: 2px dashed #000; padding: 30px; border-radius: 12px; max-width: 500px; margin: 50px auto; }
            .print-header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
            .print-qr { width: 120px; height: 120px; margin: 15px auto; border: 1px solid #000; display: flex; align-items: center; justify-content: center; font-size: 10px; }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `;
    window.print();
    // Restore page
    document.body.innerHTML = originalContent;
    window.location.reload(); // Reload to bind React handlers back
  };

  return (
    <div className="container py-4">
      {/* 1. Header / Directory Navigation */}
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h2 className="fw-bold text-main">JobFest Platform Directory</h2>
          <p className="text-muted mb-0">Browse major campus hiring drives, register to get your virtual entry badge, and apply directly to approved employers.</p>
        </div>
        {selectedJobFest && (
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={() => setSelectedJobFest(null)}>
            <FiChevronRight style={{ transform: 'rotate(180deg)' }} /> Back to Directory
          </button>
        )}
      </div>

      {!selectedJobFest ? (
        /* ==================== DIRECTORY VIEW ==================== */
        loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
          </div>
        ) : jobFests.length === 0 ? (
          <div className="text-center py-5 bg-white shadow-sm rounded-4 p-5">
            <FiCalendar size={50} className="text-muted mb-3" />
            <h5 className="fw-bold text-dark">No Active JobFests Available</h5>
            <p className="text-muted max-width-500 mx-auto">There are no external recruitment drives hosted at the moment. Keep an eye on announcements!</p>
          </div>
        ) : (
          <div className="row g-4">
            {jobFests.map(jf => (
              <div className="col-md-6 col-lg-4" key={jf._id}>
                <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden hover-lift flex-column justify-content-between d-flex">
                  <div style={{ height: '140px', backgroundColor: 'var(--hv-elevated)', position: 'relative' }}>
                    {jf.coverBannerUrl ? (
                      <img src={jf.coverBannerUrl} alt={jf.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div className="d-flex align-items-center justify-content-center h-100 text-muted small fw-bold">
                        Hirovate Placement Event
                      </div>
                    )}
                    <span className="badge bg-primary px-3 py-2 small rounded-pill" style={{ position: 'absolute', top: '12px', right: '12px' }}>
                      {jf.category}
                    </span>
                  </div>
                  
                  <div className="p-4 flex-grow-1">
                    <h5 className="fw-bold text-dark mb-1 text-truncate" title={jf.title}>{jf.title}</h5>
                    <p className="text-muted small text-truncate-2 mb-3">{jf.description}</p>
                    
                    <div className="d-flex align-items-center gap-2 text-muted small mb-2">
                      <FiCalendar size={14} className="text-primary" />
                      <span>{new Date(jf.startDate).toLocaleDateString()} to {new Date(jf.endDate).toLocaleDateString()}</span>
                    </div>

                    <div className="d-flex align-items-center gap-2 text-muted small mb-3">
                      <FiMapPin size={14} className="text-primary" />
                      <span className="text-truncate">{jf.venueName}, {jf.city}</span>
                    </div>

                    <div className="d-flex gap-3 pt-3 border-top text-muted small">
                      <span>Companies: <strong>{jf.companiesCount || 0}</strong></span>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    {jf.isRegistered ? (
                      <button className="btn btn-success w-100 fw-semibold d-flex align-items-center justify-content-center gap-2" onClick={() => handleViewEnrolled(jf)}>
                        <FiCheckCircle /> Enrolled — Access Event Dashboard
                      </button>
                    ) : (
                      <button className="btn btn-primary w-100 fw-semibold" onClick={() => handleEnrollClick(jf)}>
                        Enroll in JobFest
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* ==================== EVENT DETAILS & TABS ==================== */
        subLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
            <p className="mt-2 text-muted">Loading your event badge and hiring companies...</p>
          </div>
        ) : (
          <div className="row g-4">
            {/* Sidebar Tabs */}
            <div className="col-lg-3">
              <div className="card border-0 shadow-sm p-3 rounded-4">
                <h6 className="fw-bold text-muted small px-2 mb-3">Navigation Menu</h6>
                <div className="nav flex-column nav-pills gap-2">
                  <button 
                    className={`nav-link text-start fw-semibold py-2.5 px-3 rounded-3 d-flex align-items-center gap-2 ${activeSubTab === 'icard' ? 'active bg-primary' : 'text-dark bg-light'}`}
                    onClick={() => setActiveSubTab('icard')}
                  >
                    <FiPrinter /> Identity Pass / I-Card
                  </button>
                  <button 
                    className={`nav-link text-start fw-semibold py-2.5 px-3 rounded-3 d-flex align-items-center gap-2 ${activeSubTab === 'companies' ? 'active bg-primary' : 'text-dark bg-light'}`}
                    onClick={() => setActiveSubTab('companies')}
                  >
                    <FiBriefcase /> Companies & Openings ({companies.length})
                  </button>
                </div>
              </div>
            </div>

            {/* Tab Contents */}
            <div className="col-lg-9">
              <AnimatePresence mode="wait">
                {activeSubTab === 'icard' && (
                  <motion.div 
                    key="icard-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="premium-card p-4"
                  >
                    <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                      <div>
                        <h5 className="fw-bold mb-1 text-dark">Identity Verification Card</h5>
                        <p className="text-muted small mb-0">Present this pass on your phone or print a physical copy at the venue check-in counters.</p>
                      </div>
                      <button className="btn btn-outline-primary btn-sm fw-semibold d-flex align-items-center gap-2" onClick={handlePrintICard}>
                        <FiPrinter /> Print Pass
                      </button>
                    </div>

                    {/* Virtual I-Card Design */}
                    <div className="d-flex justify-content-center py-3">
                      <div 
                        id="student-icard-printable"
                        className="card border shadow-lg overflow-hidden position-relative" 
                        style={{ width: '420px', borderRadius: '18px', background: 'linear-gradient(135deg, #0D1014 0%, #1A1F26 100%)', color: '#F4F5F7', borderColor: 'var(--hv-accent)' }}
                      >
                        {/* Event Branding */}
                        <div className="p-4 text-center border-bottom border-white border-opacity-10 position-relative" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                          <span className="badge bg-warning text-dark px-3 py-1 mb-2 fw-bold text-uppercase small">JobFest Pass</span>
                          <h5 className="fw-bold mb-1 text-white text-truncate">{selectedJobFest.title}</h5>
                          <span className="text-white-50 small d-block">{selectedJobFest.venueName}, {selectedJobFest.city}</span>
                        </div>

                        {/* Candidate Details */}
                        <div className="p-4 text-start">
                          <div className="row g-3">
                            <div className="col-8">
                              <span className="text-white-50 small d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Candidate Name</span>
                              <h6 className="fw-bold mb-3 text-white">{registrationData?.student?.name}</h6>
                              
                              <span className="text-white-50 small d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Email Address</span>
                              <p className="small mb-3 text-truncate">{registrationData?.student?.email}</p>

                              <div className="row">
                                <div className="col-6">
                                  <span className="text-white-50 small d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Course</span>
                                  <span className="fw-semibold text-white small">{registrationData?.course}</span>
                                </div>
                                <div className="col-6">
                                  <span className="text-white-50 small d-block text-uppercase" style={{ fontSize: '0.7rem' }}>CGPA</span>
                                  <span className="fw-semibold text-white small">{registrationData?.cgpa} / 10</span>
                                </div>
                              </div>
                            </div>

                            {/* Verification Code/Bar */}
                            <div className="col-4 d-flex flex-column align-items-center justify-content-center border-start border-white border-opacity-10 ps-3">
                              {/* Simulated QR Code representation */}
                              <div className="bg-white p-2 rounded-3 mb-2" style={{ width: '80px', height: '80px' }}>
                                <img 
                                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=JOBFEST-${selectedJobFest._id}-${registrationData?.student?._id}`} 
                                  alt="Identity Code" 
                                  style={{ width: '100%', height: '100%' }}
                                />
                              </div>
                              <span className="text-white-50 small text-center" style={{ fontSize: '0.6rem' }}>Scan at Entry</span>
                            </div>
                          </div>
                        </div>

                        {/* Footer schedule */}
                        <div className="p-3 bg-dark bg-opacity-25 text-center text-white-50 small" style={{ fontSize: '0.75rem' }}>
                          Validity: {new Date(selectedJobFest.startDate).toLocaleDateString()} to {new Date(selectedJobFest.endDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeSubTab === 'companies' && (
                  <motion.div 
                    key="companies-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="premium-card p-4"
                  >
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 border-bottom pb-3">
                      <div>
                        <h5 className="fw-bold mb-1 text-dark">Approved Companies & Roles</h5>
                        <p className="text-muted small mb-0">Browse through recruiters approved by the host to take interviews in this event.</p>
                      </div>
                      
                      {/* Search Bar */}
                      <div className="position-relative" style={{ width: '250px' }}>
                        <FiSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                        <input 
                          type="text" 
                          className="form-control form-control-sm ps-5 rounded-pill" 
                          placeholder="Search employer..." 
                          value={companySearch}
                          onChange={(e) => setCompanySearch(e.target.value)}
                        />
                      </div>
                    </div>

                    {companies.length === 0 ? (
                      <div className="text-center py-5 text-muted">
                        <FiBriefcase size={40} className="mb-2" />
                        <p className="mb-0">No approved companies list for this JobFest drive yet.</p>
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-4">
                        {companies
                          .filter(comp => comp.companyName.toLowerCase().includes(companySearch.toLowerCase()))
                          .map(comp => {
                            // Find jobs offered by this specific company for this JobFest
                            const compJobs = jobs.filter(j => j.company?._id === comp._id);

                            return (
                              <div className="card border-0 bg-light p-4 rounded-4" key={comp._id}>
                                <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-3 border-bottom pb-3">
                                  <div>
                                    <h5 className="fw-bold text-dark mb-1">{comp.companyName}</h5>
                                    <span className="badge bg-secondary-light text-dark small">{comp.industry || 'Tech & Recruiting'}</span>
                                    <p className="text-muted small mt-2 mb-0">{comp.description}</p>
                                  </div>
                                  {comp.website && (
                                    <a href={comp.website} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary">
                                      Visit Website
                                    </a>
                                  )}
                                </div>

                                <h6 className="fw-bold text-secondary mb-3 small text-uppercase">Hiring Vacancies ({compJobs.length})</h6>
                                
                                {compJobs.length === 0 ? (
                                  <p className="text-muted small mb-0">No specific jobs linked for this drive. Contact company representative at desk.</p>
                                ) : (
                                  <div className="row g-3">
                                    {compJobs.map(job => {
                                      const isApplied = appliedJobIds.has(job._id);

                                      return (
                                        <div className="col-md-6" key={job._id}>
                                          <div className="bg-white p-3 rounded-3 shadow-xs border d-flex flex-column justify-content-between h-100">
                                            <div>
                                              <div className="d-flex justify-content-between align-items-start">
                                                <h6 className="fw-bold text-dark mb-1">{job.title}</h6>
                                                <span className="badge bg-success-light text-success small">{job.salaryPackage}</span>
                                              </div>
                                              <span className="text-muted small d-block mb-2">Role: {job.role}</span>
                                              
                                              <div className="small text-muted mb-3">
                                                <div>📍 <strong>Location:</strong> {job.location} ({job.workMode})</div>
                                                <div>🎓 <strong>Criteria:</strong> {job.eligibilityCriteria}</div>
                                                <div>🔧 <strong>Skills:</strong> {job.skillsRequired?.join(', ')}</div>
                                              </div>
                                            </div>

                                            {isApplied ? (
                                              <button className="btn btn-sm btn-success w-100 fw-semibold" disabled>
                                                Applied successfully
                                              </button>
                                            ) : (
                                              <button className="btn btn-sm btn-primary w-100 fw-semibold" onClick={() => handleApplyJob(job._id)}>
                                                Apply to Position
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )
      )}

      {/* ==================== ENROLL MODAL ==================== */}
      {showEnrollModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold text-dark">Enrollment Verification form</h5>
                <button type="button" className="btn-close" onClick={() => setShowEnrollModal(false)} />
              </div>
              
              <form onSubmit={handleEnrollSubmit}>
                <div className="modal-body p-4">
                  <p className="text-muted small mb-4">Please verify or input your current academic credentials to register interest in <strong>{enrollJobFest?.title}</strong>.</p>
                  
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Course / Specialization *</label>
                    <select 
                      className="form-select"
                      value={enrollForm.course}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, course: e.target.value }))}
                      required
                    >
                      <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                      <option value="M.Tech">M.Tech</option>
                      <option value="MCA">MCA</option>
                      <option value="BCA">BCA</option>
                      <option value="MBA">MBA</option>
                      <option value="B.Sc">B.Sc</option>
                    </select>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">Graduation Year *</label>
                        <input 
                          type="number" 
                          className="form-control"
                          value={enrollForm.graduationYear}
                          onChange={(e) => setEnrollForm(prev => ({ ...prev, graduationYear: e.target.value }))}
                          min="2020" 
                          max="2035"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="col-6">
                      <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">CGPA / Mark Score *</label>
                        <input 
                          type="number" 
                          step="0.01"
                          placeholder="e.g. 8.4"
                          className="form-control"
                          value={enrollForm.cgpa}
                          onChange={(e) => setEnrollForm(prev => ({ ...prev, cgpa: e.target.value }))}
                          min="0" 
                          max="10"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Skills (Comma-separated)</label>
                    <input 
                      type="text" 
                      placeholder="React, Node.js, Python, SQL"
                      className="form-control"
                      value={enrollForm.skills}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, skills: e.target.value }))}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Specific Placement Interests / Tags</label>
                    <input 
                      type="text" 
                      placeholder="Software Development, Data Analyst"
                      className="form-control"
                      value={enrollForm.interestTags}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, interestTags: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light" onClick={() => setShowEnrollModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary px-4 fw-semibold">Submit & Enroll</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseJobFests;
