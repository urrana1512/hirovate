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
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Description</label>
                <textarea className="form-control" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} required />
              </div>

              <h6 className="fw-bold text-dark mt-4 mb-3">Registered Address</h6>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Street Address</label>
                <input type="text" className="form-control" value={street} onChange={(e) => setStreet(e.target.value)} required />
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">City</label>
                  <input type="text" className="form-control" value={city} onChange={(e) => setCity(e.target.value)} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">State</label>
                  <input type="text" className="form-control" value={state} onChange={(e) => setState(e.target.value)} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small fw-semibold text-muted">Pincode</label>
                  <input type="text" className="form-control" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                </div>
              </div>

              <div className="d-flex justify-content-end mt-4">
                <button type="submit" className="btn btn-primary d-flex align-items-center gap-2 py-2 px-4 fw-semibold" disabled={saving}>
                  <FiSave /> {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>

          {/* Team management */}
          <div className="card border-0 shadow-sm p-4">
            <h5 className="fw-bold text-dark mb-2">Team Management</h5>
            <p className="text-muted small mb-4">Invite administrators or coordinators under this Organizer account.</p>

            <form onSubmit={handleInviteTeam} className="row g-2 mb-4 align-items-end">
              <div className="col-md-4">
                <label className="form-label small text-muted">Name</label>
                <input 
                  type="text" 
                  className="form-control form-control-sm" 
                  value={newMember.name} 
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} 
                  placeholder="Staff Name"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small text-muted">Email</label>
                <input 
                  type="email" 
                  className="form-control form-control-sm" 
                  value={newMember.email} 
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })} 
                  placeholder="staff@org.com"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small text-muted">Role Permissions</label>
                <select 
                  className="form-select form-select-sm" 
                  value={newMember.role} 
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                >
                  <option value="Event Manager">Event Manager</option>
                  <option value="Coordinator">Coordinator</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              <div className="col-md-1">
                <button type="submit" className="btn btn-sm btn-primary w-100 py-2 d-flex justify-content-center align-items-center">
                  <FiPlus />
                </button>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table align-middle small">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Sub-Permissions</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teamMembers.map((member, idx) => (
                    <tr key={idx}>
                      <td className="fw-semibold">{member.name}</td>
                      <td>{member.email}</td>
                      <td>
                        <span className="badge bg-light text-dark border">{member.role}</span>
                      </td>
                      <td className="text-end">
                        <button className="btn btn-link text-danger p-0" onClick={() => handleRemoveTeam(idx)}>
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {teamMembers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-4">No team members invited yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4">
            <h5 className="fw-bold text-dark mb-4">Change Password</h5>
            
            <form onSubmit={handlePasswordSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Current Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={passwordForm.oldPassword} 
                  onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} 
                  required 
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">New Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={passwordForm.newPassword} 
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} 
                  required 
                  minLength="6"
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">Confirm New Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={passwordForm.confirmPassword} 
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} 
                  required 
                  minLength="6"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">
                Change Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerProfileSettings;
