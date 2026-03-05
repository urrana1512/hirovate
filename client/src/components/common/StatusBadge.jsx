const STATUS_STYLES = {
  approved: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)', label: 'Approved' },
  live: { bg: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', label: 'Live' },
  active: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)', label: 'Active' },
  selected: { bg: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', label: 'Selected' },
  completed: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)', label: 'Completed' },
  present: { bg: 'var(--hv-secondary-soft)', color: 'var(--hv-secondary)', label: 'Present' },
  shortlisted: { bg: 'var(--hv-info-soft)', color: 'var(--hv-info)', label: 'Shortlisted' },
  interview_scheduled: { bg: 'var(--hv-info-soft)', color: 'var(--hv-info)', label: 'Interview Scheduled' },
  current: { bg: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', label: 'In Interview' },
  pending: { bg: 'var(--hv-warning-soft)', color: 'var(--hv-warning)', label: 'Pending' },
  'pending approval': { bg: 'var(--hv-warning-soft)', color: 'var(--hv-warning)', label: 'Pending Approval' },
  turn_near: { bg: 'var(--hv-warning-soft)', color: 'var(--hv-warning)', label: 'Turn Near' },
  more_info: { bg: 'var(--hv-info-soft)', color: 'var(--hv-info)', label: 'More Info' },
  waiting: { bg: 'var(--hv-elevated)', color: 'var(--hv-text-secondary)', label: 'Waiting' },
  applied: { bg: 'var(--hv-elevated)', color: 'var(--hv-text-primary)', label: 'Applied' },
  draft: { bg: 'var(--hv-elevated)', color: 'var(--hv-text-secondary)', label: 'Draft' },
  paused: { bg: 'var(--hv-warning-soft)', color: 'var(--hv-warning)', label: 'Paused' },
  rejected: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Rejected' },
  blocked: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Blocked' },
  cancelled: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Cancelled' },
  closed: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Closed' },
  hiring_closed: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Hiring Closed' },
  absent: { bg: 'var(--hv-danger-soft)', color: 'var(--hv-danger)', label: 'Absent' }
};

const StatusBadge = ({ status = '', label = null, pulse = false, className = '' }) => {
  const key = String(status).toLowerCase().trim();
  const style = STATUS_STYLES[key] || {
    bg: 'var(--hv-elevated)',
    color: 'var(--hv-text-secondary)',
    label: status || 'Unknown'
  };

  return (
    <span
      className={`d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill fw-semibold ${pulse ? 'animate-pulse' : ''} ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid color-mix(in srgb, ${style.color} 28%, transparent)`,
        fontSize: '0.73rem',
        lineHeight: 1.2,
        whiteSpace: 'nowrap'
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: style.color,
          flexShrink: 0
        }}
      />
      {label || style.label}
    </span>
  );
};

export default StatusBadge;
