import { FiActivity, FiCheckCircle, FiUsers, FiClock } from 'react-icons/fi';

const DashboardMockupPreview = () => {
  return (
    <div className="mx-auto mt-4" style={{ maxWidth: '920px' }}>
      <div
        className="hv-card overflow-hidden shadow-lg text-start"
        style={{ border: '1px solid var(--hv-border)' }}
      >
        {/* Window Chrome */}
        <div
          className="px-3 py-2.5 border-bottom d-flex align-items-center justify-content-between"
          style={{ backgroundColor: 'var(--hv-elevated)' }}
        >
          <div className="d-flex align-items-center gap-2">
            <span className="rounded-circle" style={{ width: '9px', height: '9px', backgroundColor: 'var(--hv-danger)' }} />
            <span className="rounded-circle" style={{ width: '9px', height: '9px', backgroundColor: 'var(--hv-warning)' }} />
            <span className="rounded-circle" style={{ width: '9px', height: '9px', backgroundColor: 'var(--hv-accent)' }} />
            <span className="small ms-2 fw-semibold" style={{ fontSize: '0.74rem', color: 'var(--hv-text-secondary)' }}>
              Hirovate Placement Workspace
            </span>
          </div>
          <div
            className="px-3 py-0.5 rounded font-mono d-none d-sm-block"
            style={{ fontSize: '0.68rem', backgroundColor: 'var(--hv-card)', border: '1px solid var(--hv-border)', color: 'var(--hv-text-secondary)' }}
          >
            app.hirovate.com/organizer/dashboard
          </div>
        </div>

        {/* Workspace Preview Body */}
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0" style={{ fontSize: '1.05rem' }}>Stanford Winter Drive 2026</h5>
              <span className="small" style={{ color: 'var(--hv-text-secondary)' }}>
                Multi-company recruitment drive in progress
              </span>
            </div>
            <span
              className="badge rounded-pill px-3 py-1.5 fw-semibold"
              style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', border: '1px solid var(--hv-accent)' }}
            >
              ● Live Drive
            </span>
          </div>

          <div className="row g-3 mb-4">
            {[
              { label: 'Recruiters Joined', val: '34', icon: <FiUsers size={15} />, tone: 'var(--hv-accent)' },
              { label: 'Students Registered', val: '412', icon: <FiCheckCircle size={15} />, tone: 'var(--hv-secondary)' },
              { label: 'Active Queues', val: '12', icon: <FiActivity size={15} />, tone: 'var(--hv-info)' }
            ].map((item) => (
              <div className="col-4" key={item.label}>
                <div className="hv-card-elevated p-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: '0.72rem', color: 'var(--hv-text-secondary)' }}>{item.label}</span>
                    <span style={{ color: item.tone }}>{item.icon}</span>
                  </div>
                  <div className="fw-bold font-mono fs-4">{item.val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Live Queue Strip */}
          <div className="hv-card-elevated p-3">
            <div className="d-flex justify-content-between align-items-center pb-2 mb-2 border-bottom">
              <span className="fw-semibold small">Active Interview Rooms</span>
              <span className="small font-mono d-flex align-items-center gap-1" style={{ color: 'var(--hv-accent)', fontSize: '0.72rem' }}>
                <FiClock size={12} /> Socket.IO Live
              </span>
            </div>
            <div className="d-flex flex-column gap-2 small">
              <div className="d-flex justify-content-between align-items-center">
                <span>Syndell Inc. · Software Engineer</span>
                <span className="font-mono fw-semibold" style={{ color: 'var(--hv-secondary)', fontSize: '0.75rem' }}>
                  Room 4 · In Interview
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span>Cognizant · QA Analyst</span>
                <span className="font-mono fw-semibold" style={{ color: 'var(--hv-warning)', fontSize: '0.75rem' }}>
                  Queue #1 · Turn Near
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardMockupPreview;
