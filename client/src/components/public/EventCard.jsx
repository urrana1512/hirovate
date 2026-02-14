import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiMapPin, FiBriefcase, FiUsers } from 'react-icons/fi';

const EventCard = ({ event }) => {
  const formattedDate = new Date(event.startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.16 }}
      className="hv-card h-100 overflow-hidden d-flex flex-column justify-content-between text-start"
    >
      <div>
        <div style={{ height: '140px', backgroundColor: 'var(--hv-elevated)', position: 'relative' }}>
          {event.coverBannerUrl ? (
            <img src={event.coverBannerUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100 small fw-semibold" style={{ color: 'var(--hv-text-secondary)' }}>
              Hirovate Recruitment Drive
            </div>
          )}
          <span
            className="badge rounded-pill px-2.5 py-1 small"
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              backgroundColor: 'var(--hv-accent)',
              color: 'var(--hv-accent-text)'
            }}
          >
            {event.category}
          </span>
        </div>

        <div className="p-4">
          <h5 className="fw-bold mb-1 text-truncate" title={event.title}>{event.title}</h5>
          <span className="small d-block mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
            Hosted by: <strong style={{ color: 'var(--hv-text-primary)' }}>{event.organizer?.orgName || event.organizerName || 'Verified Organizer'}</strong>
          </span>

          <div className="d-flex align-items-center gap-2 small mb-2" style={{ color: 'var(--hv-text-secondary)' }}>
            <FiCalendar size={14} style={{ color: 'var(--hv-accent)' }} />
            <span className="font-mono">{formattedDate}</span>
          </div>

          <div className="d-flex align-items-center gap-2 small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
            <FiMapPin size={14} style={{ color: 'var(--hv-secondary)' }} />
            <span className="text-truncate">{event.venueName}, {event.city}</span>
          </div>

          <div className="d-flex gap-3 pt-3 border-top small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>
            <span className="d-flex align-items-center gap-1"><FiBriefcase size={12} /> {event.companiesCount || 0} Companies</span>
            <span className="d-flex align-items-center gap-1"><FiUsers size={12} /> {event.studentsCount || 0} Registered</span>
          </div>
        </div>
      </div>

      <div className="p-4 pt-0">
        <Link to={`/events/${event._id}`} className="btn btn-primary w-100 py-2">
          View Details &amp; Register
        </Link>
      </div>
    </motion.div>
  );
};

export default EventCard;
