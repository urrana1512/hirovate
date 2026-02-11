import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiUsers, FiCheckCircle, FiSlash } from 'react-icons/fi';

const RecruiterManagement = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecruiters = async () => {
    try {
      const res = await api.get('/admin/recruiters');
      setRecruiters(res.data.data);
    } catch (error) {
      toast.error('Failed to load recruiters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/admin/users/${id}/status`, { status });
      toast.success(`Recruiter status updated to: ${status}`);
      fetchRecruiters();
    } catch (error) {
      toast.error('Failed to update recruiter status');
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

  return (
    <PageTransition>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">Recruiter Verification</h2>
          <p className="text-muted mb-0">Evaluate company coordinators, check official domains, and authorize dashboard clearances.</p>
        </div>
      </div>

      <div className="premium-card p-4">
        {recruiters.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th className="ps-4">Recruiter</th>
                  <th>Company Hub</th>
                  <th>Industry</th>
                  <th>Status</th>
