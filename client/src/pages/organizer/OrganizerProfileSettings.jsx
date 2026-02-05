import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiSave, FiPlus, FiTrash2, FiUser, FiSettings } from 'react-icons/fi';

const OrganizerProfileSettings = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');

  // Team Invite State
  const [teamMembers, setTeamMembers] = useState([]);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'Coordinator' });

  // Security (Change Password) State
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/organizer/profile');
      const data = res.data.data;
      setProfile(data);
      setOrgName(data.orgName || '');
      setOrgType(data.orgType || '');
      setWebsite(data.website || '');
      setDescription(data.description || '');
      setStreet(data.address?.street || '');
      setCity(data.address?.city || '');
      setState(data.address?.state || '');
      setPincode(data.address?.pincode || '');
      setRegistrationNumber(data.registrationNumber || '');
      setTeamMembers(data.teamMembers || []);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // If critical field like registration number changed, prompt re-verification
      const regNumberChanged = registrationNumber !== profile.registrationNumber;
      
      const payload = {
        orgName,
        orgType,
        website,
        description,
        registrationNumber,
        address: { street, city, state, pincode },
        status: regNumberChanged ? 'pending' : profile.status
      };

      await api.put('/organizer/profile', payload);
      toast.success(regNumberChanged ? 'Profile submitted for re-verification!' : 'Profile updated successfully!');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInviteTeam = async (e) => {
    e.preventDefault();
    if (!newMember.name || !newMember.email) return toast.error('Please enter name and email');
    
    const updatedTeam = [...teamMembers, newMember];
    try {
      await api.put('/organizer/profile', { teamMembers: updatedTeam });
      toast.success('Team member added successfully!');
      setNewMember({ name: '', email: '', role: 'Coordinator' });
      fetchProfile();
    } catch (error) {
      toast.error('Failed to invite team member');
    }
  };

  const handleRemoveTeam = async (idx) => {
    if (!window.confirm('Are you sure you want to remove this team member?')) return;
    const updatedTeam = teamMembers.filter((_, i) => i !== idx);
    try {
      await api.put('/organizer/profile', { teamMembers: updatedTeam });
      toast.success('Team member removed');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to remove team member');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    try {
      await api.put('/student/change-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password update failed');
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold text-main">Profile & Settings</h2>
        <p className="text-muted">Manage your Organization Profile, team access control, and account security.</p>
      </div>

      <div className="row g-4">
        {/* Profile details */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 mb-4">
            <h5 className="fw-bold text-dark mb-4">Organization Profile Info</h5>
            
            <form onSubmit={handleProfileSave}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Organization Name</label>
                  <input type="text" className="form-control" value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Organization Type</label>
                  <input type="text" className="form-control bg-light" value={orgType} disabled />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Website</label>
                  <input type="url" className="form-control" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-semibold text-muted">Registration / License Number</label>
                  <input type="text" className="form-control" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} />
