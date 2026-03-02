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
