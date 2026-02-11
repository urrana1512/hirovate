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
