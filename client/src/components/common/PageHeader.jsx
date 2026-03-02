const PageHeader = ({ title, subtitle, actions = null, badge = null, className = '' }) => {
  return (
    <div className={`d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 text-start ${className}`}>
      <div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h2 className="fw-bold mb-0" style={{ color: 'var(--hv-text-primary)' }}>{title}</h2>
          {badge}
        </div>
        {subtitle && (
          <p className="mb-0 mt-1 small" style={{ color: 'var(--hv-text-secondary)' }}>{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
