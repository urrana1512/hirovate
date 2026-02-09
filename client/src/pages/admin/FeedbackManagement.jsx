import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiStar, FiMessageSquare } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';

const FeedbackManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await api.get('/admin/feedbacks');
        setFeedbacks(res.data.data || []);
      } catch {
        toast.error('Failed to load ratings');
      } finally {
        setLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status" />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageHeader
        title="Ratings & Feedback"
        subtitle="Inspect five-star reviews and usability suggestions submitted by recruiters."
      />

      {feedbacks.length === 0 ? (
        <EmptyState
          icon={<FiStar size={22} />}
          title="No Platform Ratings Submitted"
          description="Recruiter feedback submissions will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {feedbacks.map((f) => (
            <div key={f._id} className="hv-card p-4 d-flex justify-content-between align-items-start flex-wrap gap-3 text-start">
              <div>
                <h6 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <FiMessageSquare size={15} style={{ color: 'var(--hv-accent)' }} />
                  {f.company?.companyName || 'Verified Recruiter'}
                </h6>
                <p className="small mb-2" style={{ color: 'var(--hv-text-secondary)' }}>{f.comment}</p>
                <span
                  className="badge rounded-pill text-capitalize px-2.5 py-1"
                  style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)' }}
                >
                  {f.category?.replace('_', ' ')}
                </span>
              </div>
              <div className="d-flex align-items-center gap-1">
                {[...Array(f.rating || 0)].map((_, i) => (
                  <FiStar key={`filled-${i}`} size={16} fill="var(--hv-warning)" stroke="var(--hv-warning)" />
                ))}
                {[...Array(Math.max(0, 5 - (f.rating || 0)))].map((_, i) => (
                  <FiStar key={`empty-${i}`} size={16} stroke="var(--hv-border)" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};

export default FeedbackManagement;
