import { AnimatePresence, motion } from 'framer-motion';
import { FiAlertTriangle, FiX } from 'react-icons/fi';

const ConfirmationModal = ({
  show,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel
}) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'var(--hv-backdrop)', zIndex: 1080 }}
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="hv-card p-4 w-100"
            style={{ maxWidth: '440px', backgroundColor: 'var(--hv-card)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="hv-icon-box"
                  style={{
                    backgroundColor: tone === 'danger' ? 'var(--hv-danger-soft)' : 'var(--hv-warning-soft)',
                    color: tone === 'danger' ? 'var(--hv-danger)' : 'var(--hv-warning)'
                  }}
                >
                  <FiAlertTriangle size={18} />
                </div>
                <h5 className="fw-bold mb-0">{title}</h5>
              </div>
              <button
                type="button"
                className="btn btn-link p-1 border-0"
                style={{ color: 'var(--hv-text-secondary)' }}
                onClick={onCancel}
              >
                <FiX size={18} />
              </button>
            </div>

            <p className="small mb-4" style={{ color: 'var(--hv-text-secondary)' }}>{message}</p>

            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={loading}>
                {cancelText}
              </button>
              <button
                type="button"
                className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? 'Processing...' : confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmationModal;
