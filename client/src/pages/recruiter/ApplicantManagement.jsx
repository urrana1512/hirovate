import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiUsers, FiAward, FiXCircle, FiCheckCircle, FiClock } from 'react-icons/fi';

const ApplicantManagement = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplicants = async () => {
    try {
      const res = await api.get('/recruiter/applicants');
      setApplicants(res.data.data);
    } catch (error) {
      toast.error('Failed to load candidate applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/recruiter/applicants/${id}/status`, { status });
      toast.success(`Candidate status updated to: ${status}`);
      fetchApplicants();
    } catch (error) {
      toast.error('Failed to update candidate status');
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </PageTransition>
    );
  }

  const handlePreviewResume = (resumeDataUrl) => {
    if (!resumeDataUrl) return;
    
    if (resumeDataUrl.startsWith('data:')) {
      try {
        const parts = resumeDataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while(n--){
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (e) {
        window.open(resumeDataUrl, '_blank');
      }
    } else {
      window.open(resumeDataUrl, '_blank');
    }
  };

  return (
    <PageTransition>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">Candidate ATS Board</h2>
          <p className="text-muted mb-0">Evaluate student applications, inspect CGPAs, and trigger shortlist or selection boards.</p>
        </div>
      </div>

      <div className="hv-card overflow-hidden">
        {applicants.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th className="ps-4">Student</th>
                  <th>CGPA Score</th>
                  <th>Course Grade</th>
                  <th>Contact</th>
                  <th>Job Role</th>
                  <th>Status</th>
                  <th className="pe-4 text-end">Evaluate</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map(app => (
                  <tr key={app._id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        {app.studentProfile?.profileImageUrl ? (
                          <img 
                            src={app.studentProfile.profileImageUrl} 
                            alt="Profile" 
                            className="rounded-circle border" 
                            style={{ width: 40, height: 40, objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="rounded-circle bg-primary-light text-primary d-flex align-items-center justify-content-center fw-bold" style={{ width: 40, height: 40 }}>
                            {app.student?.name?.charAt(0) || 'S'}
                          </div>
                        )}
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">{app.student?.name}</h6>
                          <span className="text-muted small d-block">{app.student?.email}</span>
                          <span 
                            className="badge bg-primary-light text-primary cursor-pointer mt-1" 
                            style={{ cursor: 'pointer', fontSize: '0.7rem' }}
                            onClick={() => setSelectedApp(app)}
                          >
                            Inspect Profile
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong className="text-dark">{app.studentProfile?.cgpa || 'N/A'}</strong>
                    </td>
                    <td>
                      <span className="badge bg-success-light text-success fw-bold px-2 py-1.5 rounded">
                        {app.studentProfile?.cgpa ? (
                          app.studentProfile.cgpa >= 9.0 ? 'O' :
                          app.studentProfile.cgpa >= 8.0 ? 'A+' :
                          app.studentProfile.cgpa >= 7.0 ? 'A' :
                          app.studentProfile.cgpa >= 6.0 ? 'B+' : 'B'
                        ) : 'A'}
                      </span>
                    </td>
                    <td>
                      <span className="text-muted small">{app.studentProfile?.contactNumber || app.student?.phone || 'N/A'}</span>
                    </td>
                    <td>
                      <span className="badge bg-primary-light text-primary px-3 py-2 rounded-pill fw-semibold">
                        {app.job?.role || app.job?.title || 'Software Developer'}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-primary-light text-primary px-3 py-2 rounded-pill text-capitalize">{app.status}</span>
                    </td>
                    <td className="pe-4 text-end">
                      <div className="d-flex justify-content-end gap-2 align-items-center">
                        {app.status === 'applied' && (
                          <>
                            <button className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1" disabled style={{ opacity: 0.8 }}>
                              <FiClock /> Pending
                            </button>
                            <button className="btn btn-sm btn-outline-success d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'shortlisted')}>
                              <FiAward /> Shortlist
                            </button>
                            <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'rejected')}>
                              <FiXCircle /> Reject
                            </button>
                          </>
                        )}
                        {app.status === 'shortlisted' && (
                          <>
                            <button className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'applied')}>
                              <FiClock /> Pending
                            </button>
                            <button className="btn btn-sm btn-success d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'selected')}>
                              <FiCheckCircle /> Select
                            </button>
                            <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'rejected')}>
                              <FiXCircle /> Reject
                            </button>
                          </>
                        )}
                        {app.status === 'selected' && (
                          <>
                            <button className="btn btn-sm btn-success d-flex align-items-center gap-1" disabled style={{ opacity: 0.8 }}>
                              <FiCheckCircle /> Selected
                            </button>
                            <button className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'applied')}>
                              <FiClock /> Mark Pending
                            </button>
                          </>
                        )}
                        {app.status === 'rejected' && (
                          <>
                            <button className="btn btn-sm btn-danger d-flex align-items-center gap-1" disabled style={{ opacity: 0.8 }}>
                              <FiXCircle /> Rejected
                            </button>
                            <button className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1" onClick={() => handleUpdateStatus(app._id, 'applied')}>
