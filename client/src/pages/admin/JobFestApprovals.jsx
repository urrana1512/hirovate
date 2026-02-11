import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiCheck, FiX, FiAlertCircle, FiCalendar, FiMapPin } from 'react-icons/fi';

const JobFestApprovals = () => {
  const [jobFests, setJobFests] = useState([]);
  const [selectedJf, setSelectedJf] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Pending Approval');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchJobFests = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/jobfests?status=${statusFilter === 'All' ? '' : statusFilter}`);
      setJobFests(res.data.data);
      if (selectedJf) {
        const updated = res.data.data.find(j => j._id === selectedJf._id);
        setSelectedJf(updated || null);
      }
    } catch (error) {
      toast.error('Failed to load JobFests queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobFests();
  }, [statusFilter]);

  const handleUpdateStatus = async (id, status) => {
    if (status === 'Cancelled' && !approvalNotes) {
      return toast.error('Please enter notes/rejection reason');
    }

    setActionLoading(true);
    try {
      // Map statuses: Approved maps to Live, Rejected maps to Cancelled/Draft
      // Let's support approving to 'Live' and rejecting/denying to 'Draft' or 'Cancelled'
      await api.put(`/admin/jobfests/${id}/status`, {
        status,
        approvalNotes
      });
      toast.success(`JobFest set to status: ${status}!`);
      setApprovalNotes('');
      fetchJobFests();
    } catch (error) {
      toast.error('Failed to update JobFest status');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold text-main">JobFest Approvals Queue</h2>
        <p className="text-muted">Review and moderate external organizers' custom JobFests before they go live on the platform directory.</p>
      </div>

      <div className="row g-4">
        {/* Left Side List */}
        <div className={selectedJf ? "col-lg-5" : "col-12"}>
          <div className="card border-0 shadow-sm p-3 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 text-dark">Drives Queue</h5>
              <select className="form-select form-select-sm w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="Pending Approval">Pending Review</option>
                <option value="Live">Live / Approved</option>
                <option value="Cancelled">Rejected / Cancelled</option>
                <option value="All">All JobFests</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border spinner-border-sm text-primary" />
              </div>
            ) : jobFests.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <FiAlertCircle size={30} className="mb-2" />
                <p className="mb-0">No JobFests in this queue.</p>
              </div>
            ) : (
              <div className="list-group list-group-flush" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {jobFests.map(jf => (
                  <button 
                    key={jf._id}
                    onClick={() => { setSelectedJf(jf); setApprovalNotes(''); }}
                    className={`list-group-item list-group-item-action rounded-3 mb-2 p-3 text-start d-flex justify-content-between align-items-center`}
                    style={selectedJf?._id === jf._id ? { border: '1px solid var(--hv-accent)', backgroundColor: 'var(--hv-accent-soft)' } : {}}
                  >
                    <div>
                      <h6 className="fw-bold mb-1">{jf.title}</h6>
                      <span className="small opacity-75">{jf.category} &bull; Mode: {jf.mode}</span>
                    </div>
                    <span className={`badge small rounded-pill bg-warning text-dark px-2 py-1`}>
                      {jf.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side Review Panel */}
        {selectedJf && (
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm p-4 sticky-top" style={{ top: '80px', zIndex: 10 }}>
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                  <h4 className="fw-bold text-dark mb-1">{selectedJf.title}</h4>
                  <span className="badge bg-light text-dark border small">{selectedJf.category} &bull; Organized by {selectedJf.organizer?.name}</span>
                </div>
                <button className="btn-close" onClick={() => setSelectedJf(null)} />
              </div>

              <div style={{ maxHeight: '420px', overflowY: 'auto' }} className="pe-2 mb-4">
                <h6 className="fw-bold text-primary mb-3">Event Details</h6>
                <p className="text-muted small mb-3 leading-relaxed">{selectedJf.description}</p>

                <h6 className="fw-bold text-primary mb-3">Schedule & Location</h6>
                <div className="bg-light p-3 rounded-3 small mb-3">
                  <p className="mb-2 d-flex align-items-center gap-2"><FiCalendar /> <strong>Dates:</strong> {new Date(selectedJf.startDate).toLocaleDateString()} to {new Date(selectedJf.endDate).toLocaleDateString()}</p>
                  <p className="mb-2 d-flex align-items-center gap-2"><FiMapPin /> <strong>Venue:</strong> {selectedJf.venueName}</p>
                  <p className="mb-0"><strong>Address:</strong> {selectedJf.address}, {selectedJf.city}, {selectedJf.state}</p>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="card p-3 border">
                      <h6 className="fw-bold mb-2 small text-muted">Eligibility Criteria</h6>
                      <p className="mb-1 small"><strong>Courses:</strong> {selectedJf.eligibility?.courses?.join(', ') || 'Any'}</p>
                      <p className="mb-1 small"><strong>Years:</strong> {selectedJf.eligibility?.years?.join(', ') || 'Any'}</p>
                      <p className="mb-0 small"><strong>Min Criteria:</strong> {selectedJf.eligibility?.minCriteria || 'None'}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card p-3 border">
                      <h6 className="fw-bold mb-2 small text-muted">Fees & Offers</h6>
                      <p className="mb-1 small"><strong>Capacity:</strong> {selectedJf.capacity?.maxStudents} candidates</p>
                      <p className="mb-1 small"><strong>Fee Amount:</strong> {selectedJf.companySettings?.feeAmount > 0 ? `${selectedJf.companySettings?.feeAmount} USD` : 'Free'}</p>
                      <p className="mb-0 small"><strong>Offerings:</strong> {selectedJf.companySettings?.offerings?.join(', ') || 'None'}</p>
                    </div>
                  </div>
                </div>

                {selectedJf.coverBannerUrl && (
                  <div className="mb-3">
                    <h6 className="fw-bold text-primary mb-2">Cover Banner Image</h6>
                    <img src={selectedJf.coverBannerUrl} alt="Banner" className="img-fluid rounded border shadow-sm" style={{ maxHeight: '150px', width: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>

              {/* Review Actions */}
              <div className="border-top pt-4">
                <label className="form-label small fw-semibold text-muted">Moderation Notes / Comments *</label>
                <textarea 
                  className="form-control form-control-sm mb-3" 
                  rows="2" 
                  placeholder="Approve to make it public. Reject to send back to drafts..."
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                />

                <div className="d-flex gap-2 justify-content-end">
                  <button 
                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                    onClick={() => handleUpdateStatus(selectedJf._id, 'Cancelled')}
                    disabled={actionLoading}
                  >
                    <FiX /> Decline / Cancel
                  </button>
                  <button 
                    className="btn btn-sm btn-success d-flex align-items-center gap-1 px-4"
                    onClick={() => handleUpdateStatus(selectedJf._id, 'Live')}
                    disabled={actionLoading}
                  >
                    <FiCheck /> Approve & Publish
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

export default JobFestApprovals;
