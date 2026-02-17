import { motion } from 'framer-motion';

const logos = [
  'Google', 'Microsoft', 'Amazon', 'Meta', 'Netflix', 'Salesforce', 'Cognizant', 'Infosys', 'Wipro'
];

const LogoMarquee = () => {
  return (
    <section className="py-4 border-top border-bottom overflow-hidden" style={{ backgroundColor: 'var(--hv-elevated)' }}>
      <div className="container text-center mb-3">
        <span
          className="small fw-semibold text-uppercase tracking-wider"
          style={{ color: 'var(--hv-text-secondary)', fontSize: '0.72rem' }}
        >
          Trusted by colleges, corporate HR teams, and hiring organizations
        </span>
      </div>

      <div className="d-flex position-relative overflow-hidden w-100 py-2">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
          className="d-flex gap-5 align-items-center flex-nowrap"
          style={{ width: 'max-content' }}
        >
          {[...logos, ...logos, ...logos].map((logo, idx) => (
            <div
              key={idx}
              className="fw-bold text-uppercase fs-5 mx-3"
              style={{ letterSpacing: '0.08em', whiteSpace: 'nowrap', color: 'var(--hv-text-secondary)', opacity: 0.65 }}
            >
              {logo}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default LogoMarquee;
