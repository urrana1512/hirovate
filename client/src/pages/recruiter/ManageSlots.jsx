import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiCalendar, FiClock, FiTrash2 } from 'react-icons/fi';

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

const ManageSlots = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventSettings, setEventSettings] = useState({
    startDate: '2027-03-30',
    endDate: '2027-03-31',
    eventName: 'Hirovate 2027',
    organizer: 'Hirovate Technologies'
  });

  // Modal form states
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
    capacity: 10,
    venue: 'Corporate Interview Desk B'
  });

  const fetchSettingsAndSlots = async () => {
    try {
      const settingsRes = await api.get('/settings');
      if (settingsRes.data.success && settingsRes.data.data) {
        setEventSettings(settingsRes.data.data);
        // Pre-fill date with event start date
        setFormData(prev => ({ ...prev, date: settingsRes.data.data.startDate }));
      }

      const res = await api.get('/recruiter/slots');
      setSlots(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load slots or event dates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsAndSlots();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Double check date bounds on client side
    const slotDate = new Date(formData.date);
    const minDate = new Date(eventSettings.startDate);
    const maxDate = new Date(eventSettings.endDate);

    if (slotDate < minDate || slotDate > maxDate) {
      return toast.error(`You can only generate slots between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()}!`);
    }

    try {
      await api.post('/recruiter/slots', formData);
      toast.success('Interview slot generated successfully!');
      setShowModal(false);
      setFormData({
        date: eventSettings.startDate,
        startTime: '09:00 AM',
        endTime: '10:00 AM',
        capacity: 10,
        venue: 'Corporate Interview Desk B'
      });
      const res = await api.get('/recruiter/slots');
      setSlots(res.data.data || []);
    } catch (error) {
