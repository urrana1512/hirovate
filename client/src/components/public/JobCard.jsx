import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiDollarSign } from 'react-icons/fi';

const JobCard = ({ job }) => {
  const formattedDate = new Date(job.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.16 }}
      className="hv-card p-4 d-flex flex-column justify-content-between h-100 text-start"
    >
      <div>
        <div className="d-flex align-items-center gap-3 mb-3">
          <div
            className="hv-card-elevated d-flex align-items-center justify-content-center"
            style={{ width: '44px', height: '44px', flexShrink: 0 }}
          >
            <span className="fw-bold text-uppercase font-mono" style={{ fontSize: '1.1rem', color: 'var(--hv-accent)' }}>
              {job.company?.companyName ? job.company.companyName.charAt(0) : 'J'}
            </span>
          </div>
          <div className="min-w-0">
            <h6 className="fw-bold mb-0 text-truncate" title={job.title}>{job.title}</h6>
            <span className="small text-truncate d-block" style={{ color: 'var(--hv-text-secondary)' }}>
              {job.company?.companyName || 'Verified Employer'}
            </span>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge badge-public-sage small rounded-pill px-2.5 py-1 text-capitalize">
            {job.workMode || 'on-site'}
          </span>
          <span className="badge badge-public-sage small rounded-pill px-2.5 py-1 text-capitalize">
            {job.role || 'Full-time'}
          </span>
        </div>

        <div className="small mb-4" style={{ color: 'var(--hv-text-secondary)' }}>
          <div className="d-flex align-items-center gap-2 mb-1.5">
            <FiMapPin size={13} style={{ color: 'var(--hv-info)' }} />
            <span>{job.location}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <FiDollarSign size={13} style={{ color: 'var(--hv-accent)' }} />
            <span className="font-mono" style={{ color: 'var(--hv-text-primary)' }}>
              {job.salaryPackage || 'Not disclosed'}
            </span>
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-auto">
        <span className="small font-mono" style={{ color: 'var(--hv-text-secondary)' }}>Posted {formattedDate}</span>
        <Link to={`/jobs/${job._id}`} className="fw-semibold small d-flex align-items-center gap-1">
          View Details →
        </Link>
      </div>
    </motion.div>
  );
};

export default JobCard;
