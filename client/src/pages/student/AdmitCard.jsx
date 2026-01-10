import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPrinter, FiDownload, FiMapPin, FiCalendar, FiClock, FiArrowLeft } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';

const AdmitCard = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const res = await api.get('/student/applications');
        const matched = (res.data.data || []).find((app) => app._id === id);
        setApplication(matched || null);
      } catch {
        toast.error('Failed to load admit card details');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  if (loading) {
    return (
      <PageTransition>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="spinner-border text-primary" role="status" />
        </div>
      </PageTransition>
    );
  }

  if (!application) {
    return (
      <PageTransition>
        <EmptyState
          title="Admit card not found"
          description="This application pass could not be located or you do not have access."
          action={<Link to="/student/applications" className="btn btn-primary">Back to Applications</Link>}
        />
      </PageTransition>
    );
  }

  const studentName = JSON.parse(localStorage.getItem('user') || '{}').name || 'Candidate';

  return (
    <PageTransition>
      <div className="no-print">
        <PageHeader
          title="Interview Admit Card"
          subtitle="Present this pass digitally or printed at the placement interview counter."
          actions={
            <>
              <Link to="/student/applications" className="btn btn-outline-secondary">
                <FiArrowLeft size={14} /> Applications
              </Link>
              <button type="button" className="btn btn-outline-primary" onClick={() => window.print()}>
                <FiPrinter size={14} /> Print
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => toast.success('Use Print -> Save as PDF to export Admit Card!')}
              >
                <FiDownload size={14} /> Save PDF
              </button>
            </>
          }
        />
      </div>

      <div className="hv-card p-4 p-md-5 mx-auto print-container text-start" style={{ maxWidth: '800px' }}>
        <div className="text-center border-bottom pb-4 mb-4">
          <span
            className="badge rounded-pill px-3 py-1 mb-2 fw-semibold text-uppercase tracking-wider"
            style={{ backgroundColor: 'var(--hv-accent-soft)', color: 'var(--hv-accent)', fontSize: '0.7rem' }}
          >
            Hirovate Official Pass
          </span>
          <h3 className="fw-bold mb-1">HIROVATE PLACEMENT PORTAL</h3>
