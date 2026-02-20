import { useState, useEffect } from 'react';
import api from '../../services/api';
import JobCard from '../../components/public/JobCard';
import { FiBriefcase, FiSearch, FiMapPin, FiSliders } from 'react-icons/fi';

const BrowseJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await api.get('/student/jobs/public-active');
        setJobs(res.data.data || []);
      } catch (err) {
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(search.toLowerCase()) || 
                          (job.company?.companyName || '').toLowerCase().includes(search.toLowerCase()) ||
                          job.location.toLowerCase().includes(search.toLowerCase());
    const matchesMode = modeFilter === 'All' || job.workMode === modeFilter.toLowerCase();
    const matchesRole = roleFilter === 'All' || job.role?.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesMode && matchesRole;
  });

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Job Board
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Browse Job Openings</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Apply directly to individual company openings posted platform-wide anytime, with no event or organizer involved.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="py-4 bg-light border-bottom">
        <div className="container">
          <div className="row g-3 align-items-center">
            {/* Search Input */}
            <div className="col-md-5">
              <div className="position-relative">
                <FiSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                <input 
                  type="text" 
                  className="form-control ps-5 rounded-3" 
                  placeholder="Search by title, keyword, or company..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Mode Select */}
            <div className="col-sm-3 col-md-3">
              <select className="form-select rounded-3" value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
                <option value="All">All Work Modes</option>
                <option value="on-site">On-site</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
