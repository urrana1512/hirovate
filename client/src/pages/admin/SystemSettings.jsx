import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import { FiCheckSquare, FiServer, FiCalendar, FiUser } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const SystemSettings = () => {
  const [eventName, setEventName] = useState('Hirovate 2027');
  const [organizer, setOrganizer] = useState('Hirovate');
  const [startDate, setStartDate] = useState('2027-03-30');
  const [endDate, setEndDate] = useState('2027-03-31');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/admin/settings');
        const { eventName: evName, organizer: orgName, startDate: start, endDate: end } = res.data.data;
        setEventName(evName || 'Hirovate 2027');
        setOrganizer(orgName || 'Hirovate');
        setStartDate(start || '2027-03-30');
        setEndDate(end || '2027-03-31');
      } catch (error) {
        toast.error('Failed to load system settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', {
        eventName,
        organizer,
        startDate,
        endDate
      });
      toast.success('System configurations successfully updated!');
    } catch (error) {
      toast.error('Failed to save settings');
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
          <h2 className="fw-bold text-primary mb-1">Platform System Configurations</h2>
          <p className="text-muted mb-0">Configure dynamic Hirovate drive dates, event branding, organizers, and years.</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <form onSubmit={handleSave} className="premium-card p-4 bg-white">
            <h5 className="fw-bold mb-4 text-dark"><FiServer className="text-primary me-2"/> Active Hirovate Setup</h5>
            
            <div className="row g-3 mb-4">
