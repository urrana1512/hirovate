const ChartContainer = ({ title, subtitle = null, actions = null, height = 280, children, className = '' }) => {
  return (
    <div className={`hv-card p-4 h-100 text-start d-flex flex-column ${className}`}>
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h5 className="fw-bold mb-0 fs-widget" style={{ color: 'var(--hv-text-primary)' }}>{title}</h5>
          {subtitle && <p className="small mb-0 mt-1" style={{ color: 'var(--hv-text-secondary)' }}>{subtitle}</p>}
        </div>
        {actions}
      </div>
      <div style={{ width: '100%', height, minHeight: height }}>
        {children}
      </div>
    </div>
  );
};

export default ChartContainer;
