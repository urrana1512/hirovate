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
          <p className="small mb-0 text-uppercase tracking-wider" style={{ color: 'var(--hv-text-secondary)' }}>
            Official Interview Call Letter &amp; Admit Card
          </p>
        </div>

        <div className="row g-4 align-items-center">
          <div className="col-md-8">
            <h6 className="fw-bold text-uppercase tracking-wider mb-3" style={{ color: 'var(--hv-accent)' }}>
              Candidate Information
            </h6>
            <div className="row g-2 small">
              <div className="col-5" style={{ color: 'var(--hv-text-secondary)' }}>Full Name</div>
              <div className="col-7 fw-bold">{studentName}</div>

              <div className="col-5" style={{ color: 'var(--hv-text-secondary)' }}>Application ID</div>
              <div className="col-7 font-mono">{application._id}</div>

              <div className="col-5" style={{ color: 'var(--hv-text-secondary)' }}>Role Applied</div>
              <div className="col-7 fw-semibold" style={{ color: 'var(--hv-accent)' }}>
                {application.job?.title || 'Graduate Trainee'}
              </div>

              <div className="col-5" style={{ color: 'var(--hv-text-secondary)' }}>Company</div>
              <div className="col-7 fw-semibold">{application.company?.companyName}</div>
            </div>
          </div>

          <div className="col-md-4 text-center d-flex flex-column align-items-center justify-content-center border-start">
            <div className="p-2 rounded-3 bg-white border">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=AdmitCard:${application._id}`}
                alt="QR Code"
                style={{ width: '124px', height: '124px' }}
              />
            </div>
            <span className="small mt-2" style={{ color: 'var(--hv-text-secondary)', fontSize: '0.72rem' }}>
              Scan to Verify Attendance
            </span>
          </div>
        </div>

        <hr className="my-4" />

        <h6 className="fw-bold text-uppercase tracking-wider mb-3" style={{ color: 'var(--hv-accent)' }}>
          Interview Schedule
        </h6>
        <div className="row g-3 text-center mb-4">
          <div className="col-md-4">
            <div className="hv-card-elevated p-3">
              <FiCalendar size={20} className="mb-2" style={{ color: 'var(--hv-accent)' }} />
              <div className="small fw-bold mb-1">DATE</div>
              <div className="font-mono small">
                {application.slot?.date ? new Date(application.slot.date).toLocaleDateString() : 'TBD'}
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="hv-card-elevated p-3">
              <FiClock size={20} className="mb-2" style={{ color: 'var(--hv-secondary)' }} />
              <div className="small fw-bold mb-1">TIME</div>
              <div className="font-mono small">
                {application.slot?.startTime || 'TBD'} — {application.slot?.endTime || 'TBD'}
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="hv-card-elevated p-3">
              <FiMapPin size={20} className="mb-2" style={{ color: 'var(--hv-info)' }} />
              <div className="small fw-bold mb-1">VENUE</div>
              <div className="small">{application.slot?.venue || 'Main Placements Hall'}</div>
            </div>
          </div>
        </div>

        <div className="hv-card-elevated p-3 small" style={{ color: 'var(--hv-text-secondary)' }}>
          <div className="fw-bold mb-1" style={{ color: 'var(--hv-text-primary)' }}>Important Instructions</div>
          <ol className="mb-0 ps-3">
            <li>Report to the interview venue 15 minutes before the scheduled slot.</li>
            <li>Carry a digital or printed copy of this Admit Card and your College ID card.</li>
            <li>Keep two updated copies of your resume for panel verification.</li>
          </ol>
        </div>
      </div>
    </PageTransition>
  );
};

export default AdmitCard;
