import { Link } from 'react-router-dom';
import { FiCheckCircle, FiFileText, FiAward, FiClock, FiShield } from 'react-icons/fi';
import CTABanner from '../../components/public/CTABanner';

const ForStudents = () => {
  const benefits = [
    { icon: <FiFileText />, title: 'AI Resume Score Analyzer', desc: 'Upload your resume and get immediate match suggestions, formatting recommendations, and ATS keywords to pass employer screening.' },
    { icon: <FiClock />, title: 'Real-Time Live Queues', desc: 'Track interview slot positions and wait timers from your dashboard, avoiding long manual lines at drive venues.' },
    { icon: <FiShield />, title: 'Digital Admit & Identity Pass', desc: 'Enroll for events, fill out academic details, and immediately download a print-ready QR entry card.' },
    { icon: <FiAward />, title: 'Multi-Employer Discoveries', desc: 'Search and register for major regional college JobFests, or apply to hundreds of direct direct company listings.' }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            For Candidates & Freshers
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">One Platform. Every Opportunity.</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto fs-5">
            Coordinate all your placements, analyze your resume, register for regional career drives, and manage interview schedules in one unified student panel.
          </p>
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Link to="/register" className="btn btn-public-primary">
              Create Student Account
            </Link>
            <Link to="/events" className="btn btn-public-outline-white">
              Explore Live Drives
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-public-primary">Accelerate Your Placement Journey</h2>
            <p className="text-muted small mx-auto max-width-600">Advanced placement tools built to help graduates land their dream job role.</p>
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

      {/* Steps to Join */}
      <section className="py-5 bg-light border-top border-bottom">
        <div className="container py-4 text-center">
          <h2 className="fw-bold text-public-primary mb-5">Getting Started is Simple</h2>
          
          <div className="row g-4 justify-content-center">
            {[
              { step: '1', title: 'Sign Up Profile', desc: 'Create your candidate account and verify email with the OTP code.' },
              { step: '2', title: 'Upload Resume', desc: 'Add your skills, course, and grades to compile your placement profile.' },
              { step: '3', title: 'Register & Enroll', desc: 'Search regional JobFests, input your cutoff info, and enroll to get your I-Card.' },
              { step: '4', title: 'Go Interview', desc: 'Join the live queue, check your desk slot timing, and finish your screenings.' }
            ].map((s, idx) => (
              <div className="col-md-3" key={idx}>
                <div className="text-center">
                  <div className="rounded-circle bg-public-accent text-white d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold shadow-sm" style={{ width: '50px', height: '50px', backgroundColor: 'var(--public-accent)' }}>
                    {s.step}
                  </div>
                  <h6 className="fw-bold text-dark mb-2">{s.title}</h6>
                  <p className="text-muted small mb-0 leading-relaxed px-2">{s.desc}</p>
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

export default ForStudents;
