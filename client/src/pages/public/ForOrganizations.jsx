import { Link } from 'react-router-dom';
import { FiCheckCircle, FiShield, FiTrendingUp, FiActivity, FiLayers, FiHelpCircle } from 'react-icons/fi';
import CTABanner from '../../components/public/CTABanner';

const ForOrganizations = () => {
  const benefits = [
    { icon: <FiShield />, title: 'Super Admin Security Control', desc: 'Maintain overall moderator authority. Verify organization representatives, check drive legality, and vet profiles before going live.' },
    { icon: <FiTrendingUp />, title: 'Institutional Placements Yield', desc: 'Access overall charts on selected students, package stats, recruiter statistics, and download full spreadsheets.' },
    { icon: <FiActivity />, title: 'Live Event Monitor Desk', desc: 'Oversee physical coordinate queues, monitor timing delays, and check slot allocations in real-time during live JobFests.' },
    { icon: <FiLayers />, title: 'Centralized Screening ATS', desc: 'Pre-screen candidate profiles and enforce academic cutoffs (CGPA, course, year) automatically on registrations.' }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            For Colleges & Institutes
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Host Your Own JobFest — We Handle the Rest</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto fs-5">
            The platform built for institutions, university placement cells, and corporate event cells to coordinate multi-company hiring drives seamlessly.
          </p>
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Link to="/register" className="btn btn-public-primary">
              Register Organization
            </Link>
            <Link to="/contact" className="btn btn-public-outline-white">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-public-primary">Why Host Placement Drives on Hirovate?</h2>
            <p className="text-muted small mx-auto max-width-600">Empower your coordinators and recruiters with advanced digital event management utilities.</p>
          </div>

          <div className="row g-4">
            {benefits.map((b, idx) => (
              <div className="col-md-6" key={idx}>
                <div className="card border-0 shadow-sm p-4 h-100 bg-public-beige hover-lift-public d-flex flex-row gap-3">
                  <div className="badge badge-public-accent rounded-3 p-3 text-start d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '50px', height: '50px' }}>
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

      {/* Organizer Flow Steps */}
      <section className="py-5 bg-light border-top border-bottom">
        <div className="container py-4 text-center">
          <h2 className="fw-bold text-public-primary mb-5">Platform Hosting Walkthrough</h2>
          
          <div className="row g-4 justify-content-center">
            {[
              { step: '1', title: 'Register Profile', desc: 'Fill out institution credentials, representative name, website, and upload verification papers.' },
              { step: '2', title: 'Get Verified', desc: 'Our platform administrator verifies your representative papers and approves your profile.' },
              { step: '3', title: 'Create JobFest', desc: 'Design your event wizard details: schedule dates, venue details, allowed streams, and capacity.' },
              { step: '4', title: 'Start Placements', desc: 'Approve incoming recruiters, register candidate profiles, print entry Icards, and run live interview counters.' }
            ].map((s, idx) => (
              <div className="col-md-3" key={idx}>
                <div className="text-center">
                  <div className="rounded-circle bg-public-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold shadow-sm" style={{ width: '50px', height: '50px', backgroundColor: 'var(--public-primary)' }}>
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

export default ForOrganizations;
