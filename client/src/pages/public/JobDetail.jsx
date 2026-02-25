import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiCheck } from 'react-icons/fi';

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/student/jobs/public/${id}`);
        setJob(res.data.data);
      } catch (err) {
        console.error(err);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5 mt-5">
        <div className="spinner-border text-primary py-5 mt-5" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-5 text-center mt-5">
        <h4 className="fw-bold">Job Opening Not Found</h4>
        <p className="text-muted">The requested position has been closed or is no longer accepting submissions.</p>
        <Link to="/jobs" className="btn btn-public-primary mt-3">Back to Board</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Cover Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5" style={{ minHeight: '280px' }}>
        <div className="container py-5 mt-3 position-relative z-1 text-start">
          <Link to="/jobs" className="text-public-secondary small fw-bold d-block mb-3">← Back to Board</Link>
          <span className="badge badge-public-accent mb-2 px-3 py-1 rounded-pill">{job.role || 'Full-time'}</span>
          <h1 className="fw-bold display-4 text-white mb-2">{job.title}</h1>
          <span className="text-white-50 fs-5 d-block">{job.company?.companyName || 'Verified Employer'}</span>
        </div>
      </section>

      {/* Main Info */}
      <section className="py-5 bg-white">
        <div className="container py-3">
          <div className="row g-5">
            {/* Job Description & Requirements */}
            <div className="col-lg-8">
              {/* Description */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-3">Position Description</h4>
                <p className="text-muted leading-relaxed">
                  We are looking for a motivated and talented professional to join our dynamic team. In this role, you will collaborate with cross-functional members to deliver high-quality code and support key platform features.
                </p>
                <p className="text-muted leading-relaxed">
                  The ideal candidate should have strong problem-solving skills, basic familiarity with engineering design principles, and a strong eagerness to learn and adapt to new technology frameworks.
                </p>
              </div>

              {/* Requirements checklist */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-3">Key Requirements</h4>
                <div className="d-flex flex-column gap-2">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <FiCheck className="text-success" />
                    <span>Bachelor or Master degree in Computer Science or related fields.</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <FiCheck className="text-success" />
                    <span>Familiarity with Modern Web Frameworks (like React, Node.js, Python).</span>
