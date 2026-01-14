import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import PageTransition from "../../components/PageTransition";
import api from "../../services/api";
import { toast } from "react-toastify";
import {
  FiBriefcase,
  FiMapPin,
  FiLink,
  FiCheckSquare,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiCheck,
  FiAlertTriangle,
} from "react-icons/fi";

const CompanyDetails = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [slots, setSlots] = useState([]);

  const [selectedJob, setSelectedJob] = useState(null); // The job the student clicked "Apply Now" for
  const [selectedSlot, setSelectedSlot] = useState("");
  const [showApplyModal, setShowApplyModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const [compRes, appsRes] = await Promise.all([
          api.get(`/companies/${id}`),
          api.get("/student/applications"),
        ]);
        const {
          company: comData,
          jobs: jobList,
          slots: slotList,
        } = compRes.data.data;

        setCompany(comData);
        setJobs(jobList || []);
        setSlots(slotList || []);

        const appIds = new Set(
          (appsRes.data.data || []).map((app) => app.job?._id?.toString()).filter(Boolean),
        );
        setAppliedJobIds(appIds);
      } catch (error) {
        toast.error("Failed to load company details");
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyData();
  }, [id]);

  const handleOpenApplyModal = (job) => {
    setSelectedJob(job);
    setSelectedSlot("");
    setShowApplyModal(true);
  };

  const handleConfirmApply = async () => {
    setApplying(true);
    try {
      await api.post("/student/applications", {
        companyId: id,
        jobId: selectedJob._id,
      });
      toast.success(`Successfully applied for ${selectedJob.title}!`);
      setAppliedJobIds((prev) => {
        const next = new Set(prev);
        next.add(selectedJob._id?.toString());
        return next;
      });
      setShowApplyModal(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit application",
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "60vh" }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {company?.status === "hiring_closed" && (
        <div
          className="alert alert-danger rounded-4 p-4 mb-4 d-flex align-items-center gap-3 shadow-sm"
        >
          <FiAlertTriangle className="fs-1 text-danger" />
          <div>
            <h5 className="fw-bold text-danger mb-1">
              Recruitment Drive Concluded / Company Closed
            </h5>
            <p className="mb-0 text-dark opacity-90 small">
              This recruiter has closed all interview boards and left the
              placement venue. No new application slot bookings are being
              accepted to avoid wasting candidate time.
            </p>
          </div>
        </div>
      )}

      <div className="mb-4">
        <Link to="/student/companies" className="btn btn-sm btn-light mb-3">
          ← Back to Listings
        </Link>
        <div className="d-flex align-items-center gap-3">
          <img
            src={
              company?.logoUrl ||
              company?.logo ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(company?.companyName || "Logo")}&background=random`
            }
            alt="Logo"
            className="rounded shadow-sm"
            style={{ width: 80, height: 80, objectFit: "cover" }}
          />
          <div>
            <h2 className="fw-bold text-primary mb-1">
              {company?.companyName}
            </h2>
            <p className="text-muted mb-0">
              {company?.industry || "Technology & Innovation"}
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Company Bio */}
          <div className="premium-card p-4 mb-4">
            <h5 className="fw-bold mb-3 text-dark">
              <FiBriefcase className="me-2 text-primary" /> About the Company
            </h5>
            <p className="text-dark leading-relaxed mb-0">
              {company?.description ||
                "No description provided by recruiter yet."}
            </p>
          </div>

          {/* Job Openings Details List */}
          <h5 className="fw-bold mb-3 text-dark font-poppins mt-4">
            <FiBriefcase className="me-2 text-primary" /> Active Job &
            Internship Openings
          </h5>
          {jobs.length > 0 ? (
            <div className="d-flex flex-column gap-4">
              {jobs.map((job) => {
                const isClosed =
                  job.status === "closed" ||
                  company?.status === "hiring_closed";
                return (
                  <div
                    key={job._id}
                    className="premium-card p-4 hover-lift d-flex flex-column"
                    style={
                      isClosed
                        ? {
                            filter: "grayscale(70%)",
                            opacity: 0.65,
                            border: "2px dashed var(--danger-color)",
                          }
                        : {}
                    }
                  >
                    <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
                      <div>
                        <h5 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                          {job.title}
                          {isClosed && (
                            <span
                              className="badge bg-danger text-white rounded-pill px-2 py-1 small"
                              style={{ fontSize: "0.65rem" }}
                            >
                              Closed
                            </span>
                          )}
                        </h5>
                        <span className="badge bg-primary-light text-primary text-capitalize">
                          {job.role}
                        </span>
                      </div>
                      <span className="badge bg-success-light text-success px-3 py-2 rounded-pill">
                        {job.openings} Positions Open
                      </span>
                    </div>

                    <div className="row g-3 mb-4 small text-muted">
                      <div className="col-sm-6">
                        <FiDollarSign className="text-primary me-2" /> Package:{" "}
                        <strong>{job.salaryPackage}</strong>
                      </div>
                      <div className="col-sm-6">
                        <FiBriefcase className="text-primary me-2" />{" "}
                        Experience: {job.experienceRequired}
                      </div>
                      <div className="col-sm-6">
                        <FiMapPin className="text-primary me-2" /> Location:{" "}
                        {job.location} ({job.workMode})
                      </div>
                      <div className="col-sm-6">
                        <FiCalendar className="text-primary me-2" /> Apply
                        Before: {new Date(job.deadline).toLocaleDateString()}
                      </div>
                    </div>

                    {job.skillsRequired && job.skillsRequired.length > 0 && (
                      <div className="mb-4">
                        <span className="text-muted small d-block mb-2">
                          Required Skills
                        </span>
                        <div className="d-flex flex-wrap gap-2">
                          {job.skillsRequired.map((skill, idx) => (
                            <span
                              key={idx}
