import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiCalendar, FiSliders, FiClock, FiMapPin } from 'react-icons/fi';

const InterviewManagement = () => {
  const [interviews, setInterviews] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    student: '',
    application: '',
    roundName: 'Technical Round 1',
    interviewType: 'technical',
    date: '',
    timeSlot: '',
    venue: 'Interview Booth A',
    panelName: 'Tech Panel A'
  });

  const fetchData = async () => {
    try {
      const [resInt, resApp] = await Promise.all([
        api.get('/recruiter/interviews'),
        api.get('/recruiter/applicants')
      ]);
      setInterviews(resInt.data.data);
      // Filter only shortlisted applicants for scheduling interviews
      setApplicants((resApp.data.data || []).filter(app => app.status === 'shortlisted'));
    } catch (error) {
      toast.error('Failed to load interview dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectStudent = (appId) => {
    const selectedApp = applicants.find(app => app._id === appId);
    if (selectedApp && selectedApp.student) {
      setFormData({
        ...formData,
        application: appId,
        student: selectedApp.student._id
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.student || !formData.application) {
      return toast.warn('Please select a candidate first!');
    }
    try {
      await api.post('/recruiter/interviews', formData);
      toast.success('Interview round scheduled successfully!');
      setShowModal(false);
      setFormData({
        student: '',
        application: '',
        roundName: 'Technical Round 1',
        interviewType: 'technical',
        date: '',
        timeSlot: '',
        venue: 'Interview Booth A',
        panelName: 'Tech Panel A'
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to schedule interview');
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
          <h2 className="fw-bold text-primary mb-1">Interview Panel Coordinator</h2>
          <p className="text-muted mb-0">Designate panels, map tech/HR rounds, and schedule interviews for shortlisted talents.</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2 px-4 py-2" onClick={() => setShowModal(true)}>
          <FiPlus /> Schedule Round
        </button>
      </div>

      {showModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content premium-card p-4 border-0">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">Schedule Interview Round</h5>
