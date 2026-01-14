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
