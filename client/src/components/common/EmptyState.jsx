import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ icon = null, title = 'No records found', description = '', action = null, className = '' }) => {
  return (
    <div
      className={`hv-card p-5 text-center d-flex flex-column align-items-center justify-content-center ${className}`}
      style={{ borderStyle: 'dashed' }}
    >
      <div
        className="hv-icon-box mb-3"
        style={{
          width: '48px',
          height: '48px',
          backgroundColor: 'var(--hv-elevated)',
          color: 'var(--hv-text-secondary)',
          border: '1px solid var(--hv-border)'
        }}
      >
        {icon || <FiInbox size={22} />}
      </div>
      <h5 className="fw-bold mb-1" style={{ color: 'var(--hv-text-primary)' }}>{title}</h5>
      {description && (
        <p className="small mb-3 mx-auto" style={{ color: 'var(--hv-text-secondary)', maxWidth: '420px' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
};

export default EmptyState;
