import { motion } from 'framer-motion';

const FeatureCard = ({ tag, title, description, visualType }) => {
  const renderVisual = () => {
    switch (visualType) {
      case 'progress':
        return (
          <div className="hv-card-elevated mt-3 p-3" style={{ fontSize: '0.8rem' }}>
            <div className="mb-2 fw-semibold" style={{ fontSize: '0.75rem' }}>Queue Capacity</div>
            <div className="progress" style={{ height: '6px' }}>
              <div className="progress-bar" style={{ width: '85%' }} />
            </div>
            <div className="d-flex justify-content-between mt-1.5 font-mono" style={{ fontSize: '0.68rem', color: 'var(--hv-text-secondary)' }}>
              <span>85% filled</span>
              <span>15 seats left</span>
            </div>
          </div>
        );
      case 'list':
        return (
          <div className="hv-card-elevated mt-3 p-2.5" style={{ fontSize: '0.75rem' }}>
            <div className="d-flex justify-content-between border-bottom pb-1.5 mb-1.5" style={{ fontSize: '0.72rem' }}>
              <span>Jane Doe (CS)</span>
              <span className="font-mono fw-semibold" style={{ color: 'var(--hv-secondary)' }}>✓ Checked In</span>
            </div>
            <div className="d-flex justify-content-between" style={{ fontSize: '0.72rem' }}>
              <span>John Smith (EC)</span>
              <span className="font-mono fw-semibold" style={{ color: 'var(--hv-warning)' }}>● Interviewing</span>
            </div>
          </div>
        );
      case 'chart':
        return (
          <div className="hv-card-elevated mt-3 d-flex align-items-end justify-content-between p-3" style={{ height: '68px' }}>
            {[38, 60, 34, 88, 52, 72].map((h, i) => (
              <div
                key={i}
                style={{
                  width: '12%',
                  height: `${h}%`,
                  borderRadius: '3px',
                  backgroundColor: i === 3 ? 'var(--hv-accent)' : 'var(--hv-border)'
                }}
              />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.16 }}
      className="hv-card p-4 h-100 d-flex flex-column justify-content-between text-start"
    >
      <div>
        <span
          className="badge rounded-pill mb-3 px-2.5 py-1 text-uppercase tracking-wider"
          style={{
            fontSize: '0.68rem',
            fontWeight: 600,
            backgroundColor: 'var(--hv-accent-soft)',
            color: 'var(--hv-accent)'
          }}
        >
          {tag}
        </span>
        <h5 className="fw-bold mb-2">{title}</h5>
        <p className="small mb-0 leading-relaxed" style={{ color: 'var(--hv-text-secondary)' }}>
          {description}
        </p>
      </div>
      {renderVisual()}
    </motion.div>
  );
};

export default FeatureCard;
