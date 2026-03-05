import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiCheckCircle, FiAlertCircle, FiInfo, FiArrowRight } from 'react-icons/fi';
import api from '../../services/api';

const NotificationPanel = ({ role = 'student' }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const panelRef = useRef(null);

  const notificationsPath =
    role === 'admin'
      ? '/admin/notifications'
      : role === 'company'
        ? '/recruiter/notifications'
        : role === 'organizer'
          ? '/organizer/jobfests'
          : '/student/notifications';

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await api.get('/student/notifications');
        setNotifications(res.data?.data || []);
      } catch {
        setNotifications([]);
      }
    };
    fetchNotifs();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id) => {
    try {
      await api.put(`/student/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  return (
    <div className="position-relative" ref={panelRef}>
      <button
        type="button"
        className="icon-btn position-relative"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        title="Notifications"
      >
        <FiBell size={17} />
        {unreadCount > 0 && (
          <span
            className="position-absolute top-0 end-0 rounded-circle"
            style={{
              width: '8px',
              height: '8px',
              backgroundColor: 'var(--hv-accent)',
              transform: 'translate(-4px, 5px)',
              boxShadow: '0 0 0 2px var(--hv-card)'
            }}
          />
        )}
      </button>

      {open && (
        <div
          className="position-absolute end-0 mt-2 hv-card shadow-lg overflow-hidden"
          style={{ width: '320px', zIndex: 1050, backgroundColor: 'var(--hv-elevated)' }}
        >
          <div className="d-flex justify-content-between align-items-center px-3 py-2.5 border-bottom">
            <span className="fw-bold small">Notifications</span>
            {unreadCount > 0 && (
              <span
                className="badge rounded-pill font-mono"
                style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', fontSize: '0.7rem' }}
              >
                {unreadCount} new
              </span>
            )}
          </div>

          <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div className="p-4 text-center small" style={{ color: 'var(--hv-text-secondary)' }}>
                No notifications yet.
              </div>
            ) : (
              notifications.slice(0, 6).map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && markRead(n._id)}
                  className="px-3 py-2.5 border-bottom cursor-pointer d-flex align-items-start gap-2.5"
                  style={{
                    backgroundColor: n.isRead ? 'transparent' : 'var(--hv-accent-soft)'
                  }}
                >
                  <span className="mt-1 flex-shrink-0">
                    {n.type === 'success' ? (
                      <FiCheckCircle size={14} style={{ color: 'var(--hv-secondary)' }} />
                    ) : n.type === 'error' || n.type === 'warning' ? (
                      <FiAlertCircle size={14} style={{ color: 'var(--hv-warning)' }} />
                    ) : (
                      <FiInfo size={14} style={{ color: 'var(--hv-info)' }} />
                    )}
                  </span>
                  <div className="min-w-0 flex-grow-1 text-start">
                    <div className="fw-semibold small text-truncate">{n.title || 'Update'}</div>
                    <div className="small text-truncate-2" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.75rem' }}>
                      {n.message}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            to={notificationsPath}
            onClick={() => setOpen(false)}
            className="d-flex align-items-center justify-content-center gap-1 py-2 small fw-semibold text-decoration-none"
            style={{ backgroundColor: 'var(--hv-card)', color: 'var(--hv-accent)' }}
          >
            View all <FiArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
