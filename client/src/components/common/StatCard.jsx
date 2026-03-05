import { motion } from 'framer-motion';

const TONE_MAP = {
  accent: { bg: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' },
  primary: { bg: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' },
  secondary: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' },
  success: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)' },
  info: { bg: 'var(--hv-info-soft)', color: 'var(--hv-info)' },
  warning: { bg: 'var(--hv-warning-soft)', color: 'var(--hv-warning)' },
  danger: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)' },
};

const StatCard = ({ title, value, icon, tone = 'accent', trend = null, subtitle = null, onClick = null }) => {
  const palette = TONE_MAP[tone] || TONE_MAP.accent;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
      className={`hv-kpi-card h-100 d-flex flex-column justify-content-between text-start ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div className="min-w-0">
          <span className="small fw-medium d-block mb-2" style={{ color: 'var(--hv-text-secondary)' }}>
            {title}
          </span>
          <div className="d-flex align-items-baseline gap-2 flex-wrap">
            <h3 className="fw-bold mb-0 font-mono" style={{ fontSize: '1.65rem', color: 'var(--hv-text-primary)' }}>
              {value}
            </h3>
            {trend && (
              <span
                className="small font-mono fw-semibold px-2 py-0.5 rounded-pill"
                style={{
                  fontSize: '0.7rem',
                  backgroundColor: palette.bg,
                  color: palette.color
                }}
              >
                {trend}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div
            className="hv-icon-box"
            style={{
              backgroundColor: palette.bg,
              color: palette.color,
              fontSize: '1.1rem'
            }}
          >
            {icon}
          </div>
        )}
      </div>
      {subtitle && (
        <div className="mt-3 pt-2 border-top small" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
          {subtitle}
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
