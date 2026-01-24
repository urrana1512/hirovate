import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiSave, FiEdit, FiGlobe, FiMapPin, FiUser } from 'react-icons/fi';

const parseTimeParts = (timeStr) => {
  const defaultVal = { hour: '09', minute: '00', ampm: 'AM' };
  if (!timeStr) return defaultVal;
  
  // If it's 24h clock, convert it to 12h AM/PM for selector compatibility
  if (timeStr.includes(':') && !timeStr.toLowerCase().includes('am') && !timeStr.toLowerCase().includes('pm')) {
    const parts = timeStr.trim().split(':');
    let h = parseInt(parts[0], 10);
    const m = parts[1].slice(0, 2);
    let ampm = 'AM';
    if (h >= 12) {
      ampm = 'PM';
      if (h > 12) h -= 12;
    }
    if (h === 0) h = 12;
    return {
      hour: String(h).padStart(2, '0'),
      minute: m.padStart(2, '0'),
      ampm
    };
  }

  const matches = timeStr.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!matches) return defaultVal;
  return {
    hour: matches[1].padStart(2, '0'),
    minute: matches[2].padStart(2, '0'),
    ampm: matches[3].toUpperCase()
  };
};

const TimeSelectGroup = ({ value, onChange, disabled }) => {
  const { hour, minute, ampm } = parseTimeParts(value);

  const hours = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const minutes = ['00', '15', '30', '45'];
  const ampms = ['AM', 'PM'];

  const handlePartChange = (part, val) => {
    let newHour = hour;
    let newMinute = minute;
    let newAmpm = ampm;

    if (part === 'hour') newHour = val;
    if (part === 'minute') newMinute = val;
    if (part === 'ampm') newAmpm = val;

    onChange(`${newHour}:${newMinute} ${newAmpm}`);
  };

  return (
    <div className="d-flex gap-1 align-items-center">
      <select 
        className="form-select form-select-sm" 
        value={hour} 
        onChange={(e) => handlePartChange('hour', e.target.value)}
        disabled={disabled}
        style={{ width: '68px' }}
      >
        {hours.map(h => <option key={h} value={h}>{h}</option>)}
      </select>
      <span className="text-dark fw-bold">:</span>
      <select 
        className="form-select form-select-sm" 
        value={minute} 
        onChange={(e) => handlePartChange('minute', e.target.value)}
        disabled={disabled}
        style={{ width: '68px' }}
      >
        {minutes.map(m => <option key={m} value={m}>{m}</option>)}
      </select>
      <select 
        className="form-select form-select-sm fw-bold" 
        value={ampm} 
        onChange={(e) => handlePartChange('ampm', e.target.value)}
        disabled={disabled}
        style={{ width: '72px' }}
      >
        {ampms.map(a => <option key={a} value={a}>{a}</option>)}
      </select>
    </div>
  );
};

const CompanyProfileSetup = () => {
  const [profile, setProfile] = useState({
    companyName: '',
    industry: '',
    location: '',
    website: '',
    description: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/recruiter/profile');
        setProfile(res.data.data);
      } catch (error) {
        toast.error('Failed to load profile details');
      }
    };
    fetchProfile();
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;
    if (!allowedExtensions.exec(file.name)) {
      toast.error('Only JPG, JPEG, or PNG images are allowed!');
      e.target.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error('Image size must be strictly under 1MB!');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfile(prev => ({
        ...prev,
        logoUrl: reader.result
      }));
    };
    reader.readAsDataURL(file);
    toast.success('Logo loaded successfully!');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/recruiter/profile', profile);
      setProfile(res.data.data);
      setIsEditing(false);
      toast.success('Company profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageTransition>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold text-primary mb-1">Company Workspace</h2>
          <p className="text-muted mb-0">Configure company bio, official urls, and location maps for student view boards.</p>
        </div>
        {!isEditing && (
          <button className="btn btn-outline-primary d-flex align-items-center gap-2" onClick={() => setIsEditing(true)}>
            <FiEdit /> Edit Details
          </button>
        )}
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="premium-card p-4 text-center">
            {!isEditing ? (
              profile.logoUrl ? (
                <img 
                  src={profile.logoUrl} 
                  alt="Company Logo" 
                  className="rounded-circle mb-3 border border-4 border-light shadow-sm"
                  style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                />
              ) : (
                <div className="rounded-circle bg-primary-light text-primary mx-auto mb-3 d-flex align-items-center justify-content-center fw-bold" style={{ width: 80, height: 80, fontSize: '2rem' }}>
                  {profile.companyName?.charAt(0) || 'C'}
                </div>
              )
