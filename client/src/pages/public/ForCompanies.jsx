import { Link } from 'react-router-dom';
import { FiCheckCircle, FiBriefcase, FiUsers, FiSliders, FiActivity } from 'react-icons/fi';
import CTABanner from '../../components/public/CTABanner';

const ForCompanies = () => {
  const benefits = [
    { icon: <FiBriefcase />, title: 'Pre-screened Candidate Pool', desc: 'Screen candidate details, course parameters, and graduation CGPA cutoffs before granting interview tickets.' },
    { icon: <FiUsers />, title: 'Dual Path Hiring System', desc: 'Post direct job opportunities for general candidate applications, or join college placement drives for bulk hires.' },
    { icon: <FiSliders />, title: 'Interview Queue Coordination', desc: 'Coordinators track wait lists, slot timings, and candidate attendance status automatically on active queue boards.' },
    { icon: <FiActivity />, title: 'Hiring Performance Yield', desc: 'Download comprehensive candidate reports, print admit cards, and review selections from a single company dashboard.' }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            For Recruiters & Hiring Managers
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Hire at Events. Hire Anytime. Your Choice.</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto fs-5">
            The modern platform providing companies with bulk event hiring and direct talent sourcing tools in one unified desk.
          </p>
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Link to="/register" className="btn btn-public-primary">
              Register as Recruiter
            </Link>
            <Link to="/jobs" className="btn btn-public-outline-white">
              Browse Openings
            </Link>
          </div>
        </div>
      </section>

      {/* Two-Path Explainer */}
      <section className="py-5 bg-public-beige">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-public-primary">Select Your Talent Sourcing Strategy</h2>
            <p className="text-muted small mx-auto max-width-600">Choose the hiring path that matches your current vacancy scales.</p>
          </div>

          <div className="row g-4 justify-content-center">
            {/* Path 1 */}
            <div className="col-md-5">
              <div className="card border-0 shadow-sm p-4 h-100 bg-white">
                <h5 className="fw-bold text-public-primary mb-2">1. Join a JobFest Event</h5>
                <p className="text-muted small mb-4">
                  Register to participate in multi-company recruitment events hosted by top colleges. Best for bulk hiring drives, university collaborations, and structured on-campus screenings.
                </p>
                <Link to="/events" className="btn btn-sm btn-public-primary py-2 mt-auto">
                  Browse Events to Join
                </Link>
              </div>
            </div>

            {/* Path 2 */}
            <div className="col-md-5">
              <div className="card border-0 shadow-sm p-4 h-100 bg-white">
                <h5 className="fw-bold text-public-primary mb-2">2. Post Jobs Directly</h5>
                <p className="text-muted small mb-4">
                  Create direct job openings that are immediately searchable on the student platform. Best for off-campus recruitments, immediate requirements, and virtual interviews.
                </p>
                <Link to="/login" className="btn btn-sm btn-public-outline py-2 mt-auto">
                  Post a Job Opening
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-public-primary">Enterprise Recruitment Utilities</h2>
            <p className="text-muted small mx-auto max-width-600">Everything needed to coordinate recruiters, track interviews, and increase placement metrics.</p>
          </div>

          <div className="row g-4">
            {benefits.map((b, idx) => (
              <div className="col-md-6" key={idx}>
                <div className="card border-0 shadow-sm p-4 h-100 bg-public-beige hover-lift-public d-flex flex-row gap-3">
                  <div className="badge badge-public-accent rounded-3 p-3 text-center d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '50px', height: '50px' }}>
                    {b.icon}
                  </div>
                  <div>
                    <h5 className="fw-bold text-public-primary mb-2">{b.title}</h5>
                    <p className="text-muted small mb-0 leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner />
    </div>
  );
};

export default ForCompanies;
