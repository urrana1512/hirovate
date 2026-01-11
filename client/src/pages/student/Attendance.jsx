import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiCheckSquare, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';

const Attendance = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/student/profile');
        setProfile(res.data.data);
      } catch (error) {
        toast.error('Failed to load attendance records');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const attendanceRecords = profile?.attendanceRecords || [];
  const presentCount = attendanceRecords.filter(r => r.status === 'Present').length;
  const totalCount = attendanceRecords.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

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
          <h2 className="fw-bold text-primary mb-1">My Attendance Tracker</h2>
          <p className="text-muted mb-0">Scan your profile QR code at interview venues to log live attendance status.</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Attendance stats */}
        <div className="col-lg-4">
          <div className="premium-card p-4 text-center">
            <h5 className="fw-bold mb-4"><FiCheckSquare className="me-2 text-primary" /> Overall Attendance</h5>
            <div className="position-relative d-inline-block mb-3">
              {/* Simple HSL dynamic ring */}
