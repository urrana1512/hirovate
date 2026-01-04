import { Link } from 'react-router-dom';
import { FiTwitter, FiLinkedin, FiInstagram, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer
      className="pt-5 pb-4 mt-auto text-start border-top"
      style={{ backgroundColor: 'var(--hv-sidebar)', color: 'var(--hv-text-secondary)' }}
    >
      <div className="container pt-3">
        <div className="row g-4 mb-5 small">
          <div className="col-lg-3 col-md-6 pe-md-4">
            <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none mb-3">
              <img src="/logo-light.png" alt="Hirovate" className="logo-light-only" style={{ width: '26px', height: '26px', borderRadius: '6px' }} />
              <img src="/logo-dark.png" alt="Hirovate" className="logo-dark-only" style={{ width: '26px', height: '26px', borderRadius: '6px' }} />
              <span className="fw-bold fs-5 font-display" style={{ color: 'var(--hv-text-primary)' }}>Hirovate</span>
            </Link>
            <p className="leading-relaxed mb-4">
              Enterprise recruitment events &amp; campus placement orchestration. Connecting institutions, hiring companies, and graduates in one unified workspace.
            </p>
            <div className="d-flex gap-2">
              {[FiTwitter, FiLinkedin, FiInstagram].map((Icon, idx) => (
                <a
                  key={idx}
                  href="#"
                  className="hv-card-elevated d-flex align-items-center justify-content-center"
                  style={{ width: '34px', height: '34px', color: 'var(--hv-text-secondary)' }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3" style={{ color: 'var(--hv-text-primary)' }}>Platform</h6>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li><Link to="/about" style={{ color: 'var(--hv-text-secondary)' }}>About Us</Link></li>
              <li><Link to="/pricing" style={{ color: 'var(--hv-text-secondary)' }}>Pricing Plans</Link></li>
              <li><Link to="/testimonials" style={{ color: 'var(--hv-text-secondary)' }}>Testimonials</Link></li>
              <li><Link to="/contact" style={{ color: 'var(--hv-text-secondary)' }}>Contact Us</Link></li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3" style={{ color: 'var(--hv-text-primary)' }}>Resources</h6>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li><Link to="/faqs" style={{ color: 'var(--hv-text-secondary)' }}>FAQs</Link></li>
              <li><Link to="/how-it-works" style={{ color: 'var(--hv-text-secondary)' }}>How It Works</Link></li>
              <li><Link to="/events" style={{ color: 'var(--hv-text-secondary)' }}>Live JobFests</Link></li>
              <li><Link to="/jobs" style={{ color: 'var(--hv-text-secondary)' }}>Job Board</Link></li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3" style={{ color: 'var(--hv-text-primary)' }}>Get Started</h6>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li><Link to="/register" style={{ color: 'var(--hv-text-secondary)' }}>Candidate Sign Up</Link></li>
              <li><Link to="/register" style={{ color: 'var(--hv-text-secondary)' }}>Recruiter Onboarding</Link></li>
              <li><Link to="/register" style={{ color: 'var(--hv-text-secondary)' }}>Host Registration</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3" style={{ color: 'var(--hv-text-primary)' }}>Contact Office</h6>
            <ul className="list-unstyled d-flex flex-column gap-2.5">
              <li className="d-flex align-items-start gap-2">
                <FiMapPin className="mt-1 flex-shrink-0" size={15} style={{ color: 'var(--hv-accent)' }} />
                <span>123 Innovation Drive, Sector 4, Tech Park, Bangalore 560001</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FiPhone className="flex-shrink-0" size={15} style={{ color: 'var(--hv-accent)' }} />
                <span className="font-mono">+91 (080) 456-7890</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FiMail className="flex-shrink-0" size={15} style={{ color: 'var(--hv-accent)' }} />
                <a href="mailto:support@hirovate.com" style={{ color: 'var(--hv-text-secondary)' }}>
                  support@hirovate.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-top pt-4 d-flex flex-column flex-md-row justify-content-between align-items-center small">
          <p className="mb-2 mb-md-0">&copy; {new Date().getFullYear()} Hirovate. All rights reserved.</p>
          <p className="mb-0">Connecting Placements with Speed &amp; Clarity</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
