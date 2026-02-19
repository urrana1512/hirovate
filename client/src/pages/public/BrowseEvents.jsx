import { useState, useEffect } from 'react';
import api from '../../services/api';
import EventCard from '../../components/public/EventCard';
import { FiCalendar, FiSearch, FiSliders, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';

const BrowseEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get('/student/jobfests/public-browse');
        setEvents(res.data.data || []);
      } catch (error) {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(search.toLowerCase()) || 
                          (event.organizer?.orgName || event.organizerName || '').toLowerCase().includes(search.toLowerCase()) ||
                          event.city.toLowerCase().includes(search.toLowerCase());
    const matchesMode = modeFilter === 'All' || event.mode === modeFilter;
    const matchesCat = categoryFilter === 'All' || event.category === categoryFilter;
    return matchesSearch && matchesMode && matchesCat;
  });

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-public-dark text-white py-5 pt-5 mt-5">
        <div className="container py-5 text-center mt-4">
          <span className="badge badge-public-sage mb-3 px-3 py-2 rounded-pill fw-bold text-uppercase tracking-wider" style={{ fontSize: '0.75rem' }}>
            Event Directory
          </span>
          <h1 className="fw-bold display-4 text-public-secondary mb-3">Browse JobFest Events</h1>
          <p className="text-white-50 leading-relaxed max-width-600 mx-auto">
            Discover upcoming physical, virtual, or hybrid mega recruitment drives hosted by universities and corporate cells.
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
                  placeholder="Search by drive name, host, or city..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Mode Select */}
            <div className="col-sm-3 col-md-3">
              <select className="form-select rounded-3" value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
                <option value="All">All Modes (Hybrid/In-Person)</option>
                <option value="In-person">In-Person</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Virtual">Virtual</option>
              </select>
            </div>

            {/* Category Select */}
            <div className="col-sm-3 col-md-4">
              <select className="form-select rounded-3" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
