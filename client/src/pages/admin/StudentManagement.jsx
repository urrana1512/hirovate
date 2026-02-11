import { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiUsers, FiCheckCircle, FiSlash, FiAward } from 'react-icons/fi';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [courseName, setCourseName] = useState('');
  const [courseGrade, setCourseGrade] = useState('A+');
  const [showModal, setShowModal] = useState(false);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data.data);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/admin/users/${id}/status`, { status });
      toast.success(`Student status updated to: ${status}`);
      fetchStudents();
    } catch (error) {
      toast.error('Failed to update student status');
    }
  };

  const handleSaveCredentials = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/students/${selectedStudent._id}/profile`, {
        courseName,
        courseGrade
      });
      toast.success('Hirovate Placement credentials assigned successfully!');
      setShowModal(false);
      fetchStudents();
    } catch (error) {
      toast.error('Failed to update placement credentials');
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
          <h2 className="fw-bold text-primary mb-1">Student Management Board</h2>
          <p className="text-muted mb-0">Review student CGPAs, university enrollments, and toggle account verifications.</p>
        </div>
      </div>

      <div className="premium-card p-4">
        {students.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th className="ps-4">Student</th>
                  <th>CGPA</th>
                  <th>Contact</th>
                  <th>Hirovate Course</th>
                  <th>Hirovate Grade</th>
                  <th>Status</th>
                  <th className="pe-4 text-end">Moderate</th>
                </tr>
              </thead>
              <tbody>
                {students.map(st => (
                  <tr key={st._id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        {st.profile?.profileImageUrl ? (
                          <img 
                            src={st.profile.profileImageUrl} 
                            alt="Profile" 
                            className="rounded-circle border" 
                            style={{ width: 40, height: 40, objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="rounded-circle bg-primary-light text-primary d-flex align-items-center justify-content-center fw-bold" style={{ width: 40, height: 40 }}>
                            {st.name?.charAt(0)}
                          </div>
                        )}
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">{st.name}</h6>
                          <span className="text-muted small">{st.email}</span>
