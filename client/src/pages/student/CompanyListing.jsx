import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiMapPin, FiBriefcase } from 'react-icons/fi';
import api from '../../services/api';
import PageTransition from '../../components/PageTransition';
import PageHeader from '../../components/common/PageHeader';
import SearchFilter from '../../components/common/SearchFilter';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

const CompanyListing = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        setCompanies(res.data.data || []);
      } catch {
        toast.error('Failed to load companies');
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry?.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterMode === 'tech' && !company.industry?.toLowerCase().includes('tech')) return false;
    if (filterMode === 'active' && company.status === 'hiring_closed') return false;
    return matchesSearch;
  });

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
        title="Discover Companies"
        subtitle="Explore verified hiring partners and active recruitment drives on Hirovate."
      />

      <SearchFilter
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search by company name or industry..."
        filters={[
          {
            label: 'Category',
            value: filterMode,
            onChange: setFilterMode,
            options: [
              { value: '', label: 'All Companies' },
              { value: 'tech', label: 'Technology' },
              { value: 'active', label: 'Actively Hiring' }
            ]
          }
        ]}
      />

      {filteredCompanies.length === 0 ? (
        <EmptyState
          icon={<FiBriefcase size={22} />}
          title="No companies match your search"
          description="Try clearing your filter or searching with another industry keyword."
        />
      ) : (
        <div className="row g-3">
          {filteredCompanies.map((company) => {
            const isClosed = company.status === 'hiring_closed';
            return (
              <div className="col-md-6 col-lg-4" key={company._id}>
                <div
                  className="hv-card p-4 h-100 d-flex flex-column text-start"
                  style={isClosed ? { opacity: 0.65, borderStyle: 'dashed', borderColor: 'var(--hv-danger)' } : {}}
                >
                  <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <img
                      src={
                        company.logoUrl ||
                        company.logo ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(company.companyName || 'C')}&background=1A1F26&color=B8F36B`
                      }
                      alt={company.companyName}
                      className="rounded-3 border"
                      style={{ width: 52, height: 52, objectFit: 'cover' }}
                    />
                    <StatusBadge
                      status={isClosed ? 'hiring_closed' : 'active'}
                      label={isClosed ? 'Drive Ended' : 'Actively Hiring'}
                    />
                  </div>

                  <h5 className="fw-bold mb-1">{company.companyName}</h5>
                  <p className="small mb-3" style={{ color: 'var(--hv-text-secondary)' }}>
                    {company.industry || 'Various Industries'}
                  </p>

                  <div className="d-flex flex-column gap-2 mb-4 small" style={{ color: 'var(--hv-text-secondary)' }}>
                    <div className="d-flex align-items-center gap-2">
                      <FiMapPin size={14} style={{ color: 'var(--hv-accent)' }} />
                      <span>{company.location || 'Multiple Locations'}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <FiBriefcase size={14} style={{ color: 'var(--hv-secondary)' }} />
                      <span className="text-truncate">{company.description || 'Software & Analytics Roles'}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`btn w-100 mt-auto ${isClosed ? 'btn-outline-secondary' : 'btn-primary'}`}
                    onClick={() => navigate(`/student/companies/${company._id}`)}
                  >
                    {isClosed ? 'Drive Concluded' : 'View Details & Apply'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
};

export default CompanyListing;
