import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import StatCounter from '../../components/public/StatCounter';
import CTABanner from '../../components/public/CTABanner';

const About = () => {
  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Our Story & Mission
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">About Hirovate</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Bridging organizers, corporate employers, and candidate students globally in one unified recruitment marketplace.
          </p>
        </div>
      </section>

      {/* Narrative Section */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img 
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Team collaborating" 
                className="img-fluid rounded-4 shadow" 
              />
            </div>
            
            <div className="col-lg-6 text-start">
              <span className="text-public-accent small fw-bold text-uppercase">The Platform Pivot</span>
              <h2 className="fw-bold text-public-primary mt-2 mb-4">Connecting the Placement Loop</h2>
              <p className="text-muted leading-relaxed">
                Initially launched to help single college campuses coordinate placements, Hirovate evolved into a multi-sided recruiting ecosystem. Traditional hiring suffers from fragmented spreadsheets, candidate wait delays, and manual desk errors.
              </p>
              <p className="text-muted leading-relaxed mb-4">
                Hirovate removes this administrative friction. Now, any training institute or corporate cell can host a JobFest, recruiters can apply to join drives or post direct opportunities, and candidates can manage slots, resume analyzers, and verified digital entry passes in one profile dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Counter Row */}
      <section className="py-5 bg-public-beige border-top border-bottom">
        <div className="container">
          <div className="row g-4">
            <div className="col-6 col-md-3">
              <StatCounter endValue="150" label="Institutes Onboarded" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="450" label="Hiring Employers" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="25000" label="Candidates Placed" suffix="+" />
            </div>
            <div className="col-6 col-md-3">
              <StatCounter endValue="1200" label="Mega JobFests Hosted" suffix="+" />
            </div>
          </div>
        </div>
      </section>

      {/* Value Statement Cards */}
      <section className="py-5 bg-white">
        <div className="container py-4 text-center">
          <h2 className="fw-bold text-public-primary mb-5">Our Core Values</h2>
          
          <div className="row g-4 justify-content-center">
            {[
              { title: 'Transparency', desc: 'No black-box selections. Real-time updates let students track queue counters and interview slot progress in real-time.' },
              { title: 'Efficiency', desc: 'Accelerate placement cycle timelines by 10x through automated scheduling slot bookers and ATS grading.' },
              { title: 'Inclusivity', desc: 'Open directories allow students from small campuses to easily apply for regional mega drives and standalone vacancies.' }
            ].map((v, idx) => (
              <div className="col-md-4" key={idx}>
                <div className="hv-card p-4 h-100 text-start">
                  <h5 className="fw-bold text-public-primary mb-3">{v.title}</h5>
                  <p className="text-muted small mb-0 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders / Leadership Team */}
      <section className="py-5 bg-light border-top">
        <div className="container py-4 text-center">
          <h2 className="fw-bold text-public-primary mb-5">Our Leadership Team</h2>
          
          <div className="row g-4 justify-content-center">
            {[
              { name: 'Dr. Vikram Sen', role: 'Chief Executive Officer', bio: 'Former placement dean and corporate human resources consultant with 15+ years experience in university liaisons.' },
              { name: 'Anjali Sharma', role: 'Head of Recruiting Product', bio: 'Tech product veteran focused on building enterprise applicant tracking systems (ATS) and slot schedulers.' }
            ].map((t, idx) => (
              <div className="col-md-5" key={idx}>
                <div className="card border-0 shadow-sm p-4 h-100 bg-white hover-lift-public text-start">
                  <div className="bg-light rounded-circle mb-3 d-flex align-items-center justify-content-center fw-bold text-public-primary" style={{ width: '60px', height: '60px', fontSize: '1.4rem' }}>
                    {t.name.split(' ').map(n => n.charAt(0)).join('')}
                  </div>
                  <h5 className="fw-bold text-public-primary mb-1">{t.name}</h5>
                  <span className="text-public-accent small d-block mb-3 fw-semibold">{t.role}</span>
                  <p className="text-muted small mb-0 leading-relaxed">{t.bio}</p>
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

export default About;
