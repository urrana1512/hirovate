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
                  <div className="row g-3">
                    {companies.map((comp, idx) => (
                      <div className="col-md-6" key={comp._id || idx}>
                        <div className="card border p-3 rounded-3 shadow-xs d-flex align-items-center gap-3 flex-row">
                          <div className="bg-light border rounded-circle d-flex align-items-center justify-content-center fw-bold text-public-primary" style={{ width: '45px', height: '45px', flexShrink: 0 }}>
                            {comp.companyName ? comp.companyName.charAt(0) : 'C'}
                          </div>
                          <div>
                            <h6 className="fw-bold mb-0 text-dark small">{comp.companyName}</h6>
                            <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{comp.industry || 'Tech / Finance'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar CTA Panel */}
            <div className="col-lg-4">
              <div className="hv-card p-4 rounded-4 position-sticky" style={{ top: '100px' }}>
                <h5 className="fw-bold text-public-primary mb-3">Participate in Event</h5>
                <p className="text-muted small leading-relaxed mb-4">
                  Depending on your role profile, select your path to sign up. Register as student to access queues and admit cards, or join as hiring recruiter.
                </p>

                <div className="d-grid gap-3">
                  <Link to="/register" className="btn btn-public-primary py-2.5">
                    Register Interest (Student)
                  </Link>
                  <Link to="/register" className="btn btn-public-outline py-2.5">
                    Apply to Recruit (Company)
                  </Link>
                </div>

                <div className="border-top pt-4 mt-4 text-start">
                  <h6 className="fw-bold text-public-primary small mb-3">Event Venue Info</h6>
                  <p className="text-muted small mb-2">📍 {event.venueName}, {event.city}, {event.state}</p>
                  <p className="text-muted small mb-0">📅 Mode: <strong>{event.mode} Drive</strong></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Fallback Mock Data
const MOCK_EVENTS = [
  {
    _id: 'mock-1',
    title: 'National Mega Careers Fair 2026',
    category: 'Engineering & Tech',
    organizerName: 'IIT Bombay Placement Cell',
    startDate: '2026-10-15',
    endDate: '2026-10-16',
    venueName: 'Convocation Hall, Powai',
    city: 'Mumbai',
    state: 'Maharashtra',
    mode: 'In-person',
    companiesCount: 45,
    studentsCount: 1200,
    coverBannerUrl: ''
  },
  {
    _id: 'mock-2',
    title: 'Delhi Corporate Recruitment Fest',
    category: 'Business & Finance',
    organizerName: 'Delhi University Commerce Association',
    startDate: '2026-11-05',
    endDate: '2026-11-06',
    venueName: 'Major Dhyan Chand Stadium',
    city: 'New Delhi',
    state: 'Delhi',
    mode: 'Hybrid',
    companiesCount: 30,
    studentsCount: 850,
    coverBannerUrl: ''
  },
  {
    _id: 'mock-3',
    title: 'South India Tech JobFest 2026',
    category: 'Information Technology',
    organizerName: 'Anna University Consortium',
    startDate: '2026-12-01',
    endDate: '2026-12-02',
    venueName: 'CODISSIA Trade Complex',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    mode: 'In-person',
    companiesCount: 52,
    studentsCount: 1500,
    coverBannerUrl: ''
  }
];

const MOCK_COMPANIES = [
  { companyName: 'Google India', industry: 'Internet Technologies' },
  { companyName: 'Cognizant', industry: 'IT & Consulting' },
  { companyName: 'Syndell Inc', industry: 'Software Solutions' },
  { companyName: 'Wipro Services', industry: 'Information Systems' }
];

export default EventDetail;
