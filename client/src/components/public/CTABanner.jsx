import { Link } from 'react-router-dom';

const CTABanner = () => {
  return (
    <section className="py-5 border-top border-bottom" style={{ backgroundColor: 'var(--hv-sidebar)' }}>
      <div className="container py-4 text-center">
        <h2 className="display-6 fw-bold mb-3">Ready to streamline your next placement drive?</h2>
        <p className="leading-relaxed mb-4 mx-auto" style={{ maxWidth: '580px', color: 'var(--hv-text-secondary)' }}>
          Join institutions, hiring teams, and graduates coordinating live interviews and direct recruitment on Hirovate.
        </p>

        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link to="/register" className="btn btn-primary px-4 py-2.5">
            Host an Event
          </Link>
          <Link to="/register" className="btn btn-outline-primary px-4 py-2.5">
            Hire Talent
          </Link>
          <Link to="/events" className="btn btn-outline-secondary px-4 py-2.5">
            Explore Opportunities →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTABanner;
