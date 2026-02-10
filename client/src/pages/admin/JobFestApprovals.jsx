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
