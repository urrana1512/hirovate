import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiBriefcase, FiTrash2, FiMapPin, FiCalendar, FiEdit2, FiClock, FiAlertTriangle } from 'react-icons/fi';

const parseTimeParts = (timeStr) => {
  const defaultVal = { hour: '09', minute: '00', ampm: 'AM' };
  if (!timeStr) return defaultVal;
  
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

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState(null);
  const [eventSettings, setEventSettings] = useState({
    startDate: '2027-03-30',
    endDate: '2027-03-31',
    eventName: 'Hirovate 2027',
    organizer: 'Hirovate Technologies'
  });
  
  // Form modal state
  const [showModal, setShowModal] = useState(false);
  const [editJobId, setEditJobId] = useState(null); // If set, we are updating this vacancy
  
  const [formData, setFormData] = useState({
    title: '',
    role: '',
    salaryPackage: '',
    experienceRequired: '',
    eligibilityCriteria: 'Not Specified',
    location: '',
    workMode: 'on-site',
    deadline: '',
    openings: 1,
    availability: []
  });

  // Calculate the dates array between start & end dates
  const getEventDatesArray = (start, end) => {
    const dates = [];
    let current = new Date(start);
    const stop = new Date(end);
    
    while (current <= stop) {
      dates.push(new Date(current).toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const fetchSettingsJobsAndProfile = async () => {
    try {
      const settingsRes = await api.get('/settings');
      let currentSettings = eventSettings;
      if (settingsRes.data.success && settingsRes.data.data) {
        setEventSettings(settingsRes.data.data);
        currentSettings = settingsRes.data.data;
      }

      // Initialize default availability timings based on active Hirovate dates
      const days = getEventDatesArray(currentSettings.startDate, currentSettings.endDate);
      const defaultAvails = days.map((day, idx) => ({
        date: day,
        startTime: idx === 0 ? '10:00 AM' : '09:00 AM',
        endTime: idx === 0 ? '05:00 PM' : '04:00 PM',
        attending: true
      }));

      setFormData(prev => ({
        ...prev,
        deadline: currentSettings.startDate,
        availability: defaultAvails
      }));

      const profileRes = await api.get('/recruiter/profile');
      setCompany(profileRes.data.data);

      const res = await api.get('/recruiter/jobs');
      setJobs(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load active jobs or recruiter profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsJobsAndProfile();
  }, []);

  const handleToggleCompanyClosed = async () => {
    const actionMsg = company?.status === 'hiring_closed' 
      ? 'Are you sure you want to reopen your recruitment drive?' 
      : 'Are you sure you want to CLOSE your entire recruitment drive? This will close all active job vacancies and alert all candidates that your placements have concluded!';
      
    if (!window.confirm(actionMsg)) return;

    try {
      const res = await api.put('/recruiter/toggle-status');
      setCompany(res.data.data);
      toast.success(res.data.data.status === 'hiring_closed' ? 'Recruitment drive closed globally!' : 'Recruitment drive reopened!');
      
      // Reload jobs
      const jobsRes = await api.get('/recruiter/jobs');
      setJobs(jobsRes.data.data || []);
    } catch (error) {
      toast.error('Failed to update company status');
    }
  };

  const handleToggleJobStatus = async (jobId, currentStatus) => {
    try {
      const nextStatus = currentStatus === 'closed' ? 'active' : 'closed';
      await api.put(`/recruiter/jobs/${jobId}`, { status: nextStatus });
      toast.success(nextStatus === 'closed' ? 'Interview closed for this role!' : 'Interview reopened!');
      
      const res = await api.get('/recruiter/jobs');
      setJobs(res.data.data || []);
    } catch (error) {
      toast.error('Failed to toggle interview status');
    }
  };

  const handleOpenCreateModal = () => {
    if (company?.status === 'hiring_closed') {
      return toast.warn('Reopen your recruitment drive to post new vacancies!');
    }
    setEditJobId(null);
    const days = getEventDatesArray(eventSettings.startDate, eventSettings.endDate);
    const defaultAvails = days.map((day, idx) => ({
      date: day,
      startTime: idx === 0 ? '10:00 AM' : '09:00 AM',
      endTime: idx === 0 ? '05:00 PM' : '04:00 PM',
      attending: true
    }));

    setFormData({
      title: '',
      role: '',
      salaryPackage: '',
      experienceRequired: '',
      eligibilityCriteria: 'Not Specified',
      location: '',
      workMode: 'on-site',
      deadline: eventSettings.startDate,
      openings: 1,
      availability: defaultAvails
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (job) => {
    setEditJobId(job._id);
    
    // Map existing availability or fallback to event default days
    const days = getEventDatesArray(eventSettings.startDate, eventSettings.endDate);
    const avails = days.map((day) => {
      const match = job.availability?.find(a => new Date(a.date).toISOString().split('T')[0] === day);
      return {
        date: day,
        startTime: match ? match.startTime : '09:00 AM',
        endTime: match ? match.endTime : '05:00 PM',
        attending: match ? true : false
      };
    });

    setFormData({
      title: job.title,
      role: job.role,
      salaryPackage: job.salaryPackage,
      experienceRequired: job.experienceRequired,
      eligibilityCriteria: job.eligibilityCriteria || 'Not Specified',
      location: job.location,
      workMode: job.workMode,
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : eventSettings.startDate,
      openings: job.openings,
      availability: avails
    });
    setShowModal(true);
  };

  const handleAvailabilityChange = (index, field, value) => {
    const updated = [...formData.availability];
    updated[index][field] = value;
    setFormData({ ...formData, availability: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Automatically inherit timing from company attendance profile, filtering out absent days
    const activeAvails = company?.attendanceTimings?.filter(t => t.attending).map(t => ({
      date: t.date,
      startTime: t.startTime,
      endTime: t.endTime,
