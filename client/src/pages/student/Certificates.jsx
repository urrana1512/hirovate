import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiAward, FiPlus, FiTrash, FiExternalLink } from 'react-icons/fi';

const Certificates = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCert, setNewCert] = useState({ name: '', issuer: '', date: '', url: '' });

  const fetchProfile = async () => {
    try {
      const res = await api.get('/student/profile');
      setProfile(res.data.data);
    } catch (error) {
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCert.name || !newCert.issuer) {
      return toast.warn('Certification name and issuer are required!');
    }
    try {
      const updatedCerts = [...(profile.certifications || []), newCert];
      await api.put('/student/profile', { certifications: updatedCerts });
      toast.success('Certificate added successfully!');
      setNewCert({ name: '', issuer: '', date: '', url: '' });
      setShowAddForm(false);
      fetchProfile();
    } catch (error) {
      toast.error('Failed to add certificate');
    }
  };

  const handleDelete = async (index) => {
    try {
      const updatedCerts = [...(profile.certifications || [])];
      updatedCerts.splice(index, 1);
      await api.put('/student/profile', { certifications: updatedCerts });
      toast.success('Certificate deleted successfully');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to delete certificate');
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

  const certificates = profile?.certifications || [];

  return (
    <PageTransition>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">My Certifications</h2>
          <p className="text-muted mb-0">Manage, preview, and showcase your professional course credentials.</p>
        </div>
        <button 
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <FiPlus /> {showAddForm ? 'Hide Form' : 'Add Certification'}
        </button>
      </div>

      {showAddForm && (
        <div className="premium-card p-4 mb-4 bg-white border border-primary">
          <h5 className="fw-bold mb-3 text-dark">Add New Certificate</h5>
          <form onSubmit={handleAdd}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Certification Title</label>
                <input 
                  type="text" 
                  className="form-control" 
