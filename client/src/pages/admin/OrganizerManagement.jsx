import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiCheck, FiX, FiInfo, FiAlertCircle, FiUser, FiSearch, FiFileText } from 'react-icons/fi';

const OrganizerManagement = () => {
  const [organizers, setOrganizers] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [adminNote, setAdminNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrganizers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/organizers?status=${statusFilter === 'All' ? '' : statusFilter}`);
      setOrganizers(res.data.data);
      if (selectedOrg) {
        const updated = res.data.data.find(o => o._id === selectedOrg._id);
        setSelectedOrg(updated || null);
      }
    } catch (error) {
      toast.error('Failed to load organizers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizers();
  }, [statusFilter]);

  const handleUpdateStatus = async (orgId, status) => {
    if (status === 'rejected' && !adminNote) {
      return toast.error('Please enter a note / reason for rejection');
    }
    if (status === 'more_info' && !adminNote) {
      return toast.error('Please enter details of what more information is needed');
    }

    setActionLoading(true);
    try {
      await api.put(`/admin/organizers/${orgId}/status`, {
        status,
        note: adminNote
      });
      toast.success(`Organizer status updated to ${status}!`);
      setAdminNote('');
      fetchOrganizers();
    } catch (error) {
      toast.error('Failed to update organizer status');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold text-main">Organizer Management</h2>
        <p className="text-muted">Review, approve, reject, or request more information for external JobFest hosts.</p>
      </div>

      {/* Filter and Content Row */}
      <div className="row g-4">
        {/* Left Side: Filter & List */}
        <div className={selectedOrg ? "col-lg-5" : "col-12"}>
          <div className="card border-0 shadow-sm p-3 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 text-dark">Hosts Registry</h5>
              <select className="form-select form-select-sm w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="more_info">Needs Info</option>
                <option value="All">All Organizers</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border spinner-border-sm text-primary" />
              </div>
            ) : organizers.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <FiAlertCircle size={30} className="mb-2" />
                <p className="mb-0">No organizers found.</p>
              </div>
            ) : (
              <div className="list-group list-group-flush" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {organizers.map(org => (
                  <button 
                    key={org._id}
                    onClick={() => { setSelectedOrg(org); setAdminNote(''); }}
                    className={`list-group-item list-group-item-action rounded-3 mb-2 p-3 text-start d-flex justify-content-between align-items-center`}
                    style={selectedOrg?._id === org._id ? { border: '1px solid var(--hv-accent)', backgroundColor: 'var(--hv-accent-soft)' } : {}}
                  >
                    <div>
                      <h6 className="fw-bold mb-1">{org.orgName}</h6>
                      <span className="small opacity-75">{org.orgType} &bull; Est. {org.yearEstablished || 'N/A'}</span>
                    </div>
                    <span className={`badge rounded-pill small ${org.status === 'approved' ? 'bg-success' : org.status === 'pending' ? 'bg-warning text-dark' : 'bg-danger'} px-2 py-1`}>
                      {org.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Selected Organizer Details & Review Panel */}
        {selectedOrg && (
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm p-4 sticky-top" style={{ top: '80px', zIndex: 10 }}>
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                  <h4 className="fw-bold text-dark mb-1">{selectedOrg.orgName}</h4>
                  <span className="badge bg-light text-dark border small">{selectedOrg.orgType}</span>
                </div>
                <button className="btn-close" onClick={() => setSelectedOrg(null)} />
              </div>

              <div style={{ maxHeight: '420px', overflowY: 'auto' }} className="pe-2 mb-4">
                {/* A. Org details */}
                <h6 className="fw-bold text-primary mb-3">Organization Profile</h6>
                <table className="table table-sm table-borderless small mb-4">
                  <tbody>
                    <tr><td className="fw-semibold text-muted" style={{ width: '140px' }}>Established:</td><td>{selectedOrg.yearEstablished || 'N/A'}</td></tr>
                    <tr><td className="fw-semibold text-muted">Website:</td><td><a href={selectedOrg.website} target="_blank" rel="noreferrer" className="text-decoration-none">{selectedOrg.website || 'N/A'}</a></td></tr>
                    <tr><td className="fw-semibold text-muted">License / Reg #:</td><td>{selectedOrg.registrationNumber || 'N/A'}</td></tr>
                    <tr><td className="fw-semibold text-muted">Registered Address:</td><td>{selectedOrg.address?.street}, {selectedOrg.address?.city}, {selectedOrg.address?.state} {selectedOrg.address?.pincode}</td></tr>
                    <tr><td className="fw-semibold text-muted">Description:</td><td>{selectedOrg.description || 'N/A'}</td></tr>
                  </tbody>
                </table>

                {/* B. Representative details */}
                <h6 className="fw-bold text-primary mb-3">Authorized Representative</h6>
                <table className="table table-sm table-borderless small mb-4">
                  <tbody>
                    <tr><td className="fw-semibold text-muted" style={{ width: '140px' }}>Full Name:</td><td>{selectedOrg.representative?.fullName}</td></tr>
                    <tr><td className="fw-semibold text-muted">Designation:</td><td>{selectedOrg.representative?.designation}</td></tr>
                    <tr><td className="fw-semibold text-muted">Official Email:</td><td>{selectedOrg.representative?.email}</td></tr>
                    <tr><td className="fw-semibold text-muted">Phone Number:</td><td>{selectedOrg.representative?.phone}</td></tr>
                  </tbody>
                </table>

                {/* C. Intent Declaration */}
                <h6 className="fw-bold text-primary mb-3">Declaration of Intent</h6>
                <div className="bg-light p-3 rounded-3 small mb-4">
                  <p className="mb-2"><strong>Why list on Hirovate?</strong><br/> {selectedOrg.intent?.why}</p>
                  <p className="mb-2"><strong>Past Experience organizing drives?</strong> {selectedOrg.intent?.organizedBefore ? 'Yes' : 'No'}</p>
                  {selectedOrg.intent?.organizedBefore && <p className="mb-2"><strong>Details:</strong> {selectedOrg.intent?.pastExperience}</p>}
                  <p className="mb-0"><strong>Expected Scale:</strong> Students ~ {selectedOrg.intent?.expectedStudents || 0} &bull; Companies ~ {selectedOrg.intent?.expectedCompanies || 0}</p>
                </div>

                {/* Document preview block */}
                {selectedOrg.verificationDocUrl && (
                  <div className="mb-3">
                    <h6 className="fw-bold text-primary mb-2">Uploaded Registration Document</h6>
                    <a href={selectedOrg.verificationDocUrl} download="org_doc" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2 w-fit">
                      <FiFileText /> Download / View Document File
                    </a>
                  </div>
                )}
              </div>

              {/* D. Review Action Section (Sticky bottom panel) */}
              <div className="border-top pt-4">
                <label className="form-label small fw-semibold text-muted">Admin Note / Review Feedback *</label>
                <textarea 
                  className="form-control form-control-sm mb-3" 
                  rows="2" 
                  placeholder="Enter rejection reasons or request specific document fixes..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />

                <div className="d-flex flex-wrap gap-2 justify-content-end">
                  <button 
                    className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1"
                    onClick={() => handleUpdateStatus(selectedOrg._id, 'more_info')}
                    disabled={actionLoading}
                  >
                    <FiInfo /> Request Info
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                    onClick={() => handleUpdateStatus(selectedOrg._id, 'rejected')}
                    disabled={actionLoading}
                  >
                    <FiX /> Reject
                  </button>
                  <button 
                    className="btn btn-sm btn-success d-flex align-items-center gap-1 px-3"
                    onClick={() => handleUpdateStatus(selectedOrg._id, 'approved')}
                    disabled={actionLoading}
                  >
                    <FiCheck /> Approve Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizerManagement;
