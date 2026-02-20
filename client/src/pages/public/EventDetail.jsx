import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { FiCalendar, FiMapPin, FiBriefcase, FiUsers, FiAward, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/student/jobfests/public/${id}`);
        setEvent(res.data.data);
        
        const compRes = await api.get(`/student/jobfests/public/${id}/companies`);
        setCompanies(compRes.data.data || []);
      } catch (error) {
        console.error(error);
        setEvent(null);
        setCompanies([]);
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

  if (!event) {
    return (
      <div className="container py-5 text-center mt-5">
        <h4 className="fw-bold">JobFest Event Not Found</h4>
        <p className="text-muted">The requested recruitment event is no longer active.</p>
        <Link to="/events" className="btn btn-public-primary mt-3">Back to Directory</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Banner Cover Header */}
      <section className="position-relative bg-public-dark text-white py-5 pt-5 mt-5" style={{ minHeight: '340px' }}>
        <div className="container py-5 mt-3 position-relative z-1 text-start">
          <Link to="/events" className="text-public-secondary small fw-bold d-block mb-3">← Back to Directory</Link>
          <span className="badge badge-public-accent mb-2 px-3 py-1 rounded-pill">{event.category}</span>
          <h1 className="fw-bold display-4 text-white mb-2">{event.title}</h1>
          
          <div className="d-flex flex-wrap gap-4 text-white-50 mt-3 small">
            <span className="d-flex align-items-center gap-1"><FiCalendar className="text-public-secondary" /> {new Date(event.startDate).toLocaleDateString()} to {new Date(event.endDate).toLocaleDateString()}</span>
            <span className="d-flex align-items-center gap-1"><FiMapPin className="text-public-secondary" /> {event.venueName}, {event.city}</span>
            <span className="d-flex align-items-center gap-1"><FiBriefcase className="text-public-secondary" /> {event.companiesCount || companies.length} Participating Companies</span>
          </div>
        </div>
      </section>

      {/* Grid Content */}
      <section className="py-5 bg-white">
        <div className="container py-3">
          <div className="row g-5">
            {/* Main Info */}
            <div className="col-lg-8">
              {/* About */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-3">About This Event</h4>
                <p className="text-muted leading-relaxed" style={{ whiteSpace: 'pre-line' }}>
                  {event.description || 'This JobFest recruitment drive connects multiple hiring corporate employers and candidate graduates. Hosted physically at the venue, recruiters conduct on-spot interviews, resume screening, and shortlisting.'}
                </p>
              </div>

              {/* Eligibility */}
              <div className="mb-5 p-4 rounded-4 hv-card-elevated">
                <h5 className="fw-bold text-public-primary mb-3">Hiring Eligibility Criteria</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <span className="text-muted small d-block">Eligible Courses</span>
                    <strong className="text-dark small">{event.eligibility?.courses?.join(', ') || 'B.Tech / B.E., MCA, BCA, M.Tech, B.Sc'}</strong>
                  </div>
                  <div className="col-md-6">
                    <span className="text-muted small d-block">Graduation Batches</span>
                    <strong className="text-dark small">{event.eligibility?.years?.join(', ') || '2025, 2026, 2027'}</strong>
                  </div>
                  <div className="col-md-12 border-top pt-3 mt-3">
                    <span className="text-muted small d-block">Academic Cutoff Details</span>
                    <strong className="text-dark small">{event.eligibility?.minCriteria || 'CGPA >= 6.5 or equivalent percentage'}</strong>
                  </div>
                </div>
              </div>

              {/* Participating Companies Grid */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-4">Participating Employers</h4>
                {companies.length === 0 ? (
                  <p className="text-muted small">Companies list is currently pending host approval.</p>
                ) : (
