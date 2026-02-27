import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiCheck } from 'react-icons/fi';

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/student/jobs/public/${id}`);
        setJob(res.data.data);
      } catch (err) {
        console.error(err);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5 mt-5">
        <div className="spinner-border text-primary py-5 mt-5" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-5 text-center mt-5">
        <h4 className="fw-bold">Job Opening Not Found</h4>
        <p className="text-muted">The requested position has been closed or is no longer accepting submissions.</p>
        <Link to="/jobs" className="btn btn-public-primary mt-3">Back to Board</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Cover Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5" style={{ minHeight: '280px' }}>
        <div className="container py-5 mt-3 position-relative z-1 text-start">
          <Link to="/jobs" className="text-public-secondary small fw-bold d-block mb-3">← Back to Board</Link>
          <span className="badge badge-public-accent mb-2 px-3 py-1 rounded-pill">{job.role || 'Full-time'}</span>
          <h1 className="fw-bold display-4 text-white mb-2">{job.title}</h1>
          <span className="text-white-50 fs-5 d-block">{job.company?.companyName || 'Verified Employer'}</span>
        </div>
      </section>

      {/* Main Info */}
      <section className="py-5 bg-white">
        <div className="container py-3">
          <div className="row g-5">
            {/* Job Description & Requirements */}
            <div className="col-lg-8">
              {/* Description */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-3">Position Description</h4>
                <p className="text-muted leading-relaxed">
                  We are looking for a motivated and talented professional to join our dynamic team. In this role, you will collaborate with cross-functional members to deliver high-quality code and support key platform features.
                </p>
                <p className="text-muted leading-relaxed">
                  The ideal candidate should have strong problem-solving skills, basic familiarity with engineering design principles, and a strong eagerness to learn and adapt to new technology frameworks.
                </p>
              </div>

              {/* Requirements checklist */}
              <div className="mb-5">
                <h4 className="fw-bold text-public-primary mb-3">Key Requirements</h4>
                <div className="d-flex flex-column gap-2">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <FiCheck className="text-success" />
                    <span>Bachelor or Master degree in Computer Science or related fields.</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <FiCheck className="text-success" />
                    <span>Familiarity with Modern Web Frameworks (like React, Node.js, Python).</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <FiCheck className="text-success" />
                    <span>Strong understanding of data structures, databases, and algorithms.</span>
                  </div>
                </div>
              </div>

              {/* Skills row */}
              <div className="mb-5">
                <h5 className="fw-bold text-public-primary mb-3">Preferred Technical Skills</h5>
                <div className="d-flex flex-wrap gap-2">
                  {(job.skillsRequired || ['React', 'Node.js', 'Express', 'MongoDB']).map((s, idx) => (
                    <span className="badge badge-public-sage px-3 py-2 rounded-pill small" key={idx}>{s}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA Sidebar Panel */}
            <div className="col-lg-4">
              <div className="hv-card p-4 rounded-4 position-sticky" style={{ top: '100px' }}>
                <h5 className="fw-bold text-public-primary mb-3">Apply to Position</h5>
                <p className="text-muted small leading-relaxed mb-4">
                  Please log in or register your student account to apply for this vacancy directly on Hirovate.
                </p>

                <Link to="/login" className="btn btn-public-primary w-100 py-2.5 mb-3">
                  Apply Now
                </Link>

                <div className="border-top pt-4 mt-4 text-start">
                  <h6 className="fw-bold text-public-primary small mb-3">Job Details Summary</h6>
                  <p className="text-muted small mb-2">📍 Location: <strong>{job.location} ({job.workMode || 'on-site'})</strong></p>
                  <p className="text-muted small mb-2">💼 Package: <strong>{job.salaryPackage || 'Not disclosed'}</strong></p>
                  <p className="text-muted small mb-0">🎓 Criteria: <strong>{job.eligibilityCriteria || 'No cut-off'}</strong></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Fallback Mock Data
const MOCK_JOBS = [
  {
    _id: 'mock-job-1',
    title: 'Software Engineer Graduate',
    company: { companyName: 'Syndell Technologies' },
    workMode: 'hybrid',
    role: 'Full-time',
    location: 'Bangalore',
    salaryPackage: '12 - 14 LPA',
    eligibilityCriteria: 'CGPA >= 7.0',
    skillsRequired: ['React', 'Node.js', 'SQL']
  },
  {
    _id: 'mock-job-2',
    title: 'Associate Product Manager',
    company: { companyName: 'Hike Digital' },
    workMode: 'remote',
    role: 'Full-time',
    location: 'New Delhi',
    salaryPackage: '10 - 12 LPA',
    eligibilityCriteria: 'CGPA >= 6.5',
    skillsRequired: ['Product Analytics', 'Roadmapping']
  },
  {
    _id: 'mock-job-3',
    title: 'UI/UX Design Intern',
    company: { companyName: 'DesignLabs' },
    workMode: 'on-site',
    role: 'Internship',
    location: 'Pune',
    salaryPackage: '30,000 / month',
    eligibilityCriteria: 'No cutoff criteria',
    skillsRequired: ['Figma', 'Prototyping']
  }
];

export default JobDetail;
