import { FiSearch, FiX } from 'react-icons/fi';

const SearchFilter = ({
  searchValue = '',
  onSearchChange,
  placeholder = 'Search...',
  filters = [],
  actions = null,
  className = ''
}) => {
  return (
    <div className={`hv-card p-3 mb-4 d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-3 ${className}`}>
      <div className="position-relative flex-grow-1" style={{ maxWidth: '420px' }}>
        <FiSearch
          size={15}
          className="position-absolute top-50 start-0 translate-middle-y ms-3"
          style={{ color: 'var(--hv-text-secondary)', pointerEvents: 'none' }}
        />
        <input
          type="text"
          className="form-control ps-5 pe-5"
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
        {searchValue && (
          <button
            type="button"
            className="btn btn-link p-0 border-0 position-absolute top-50 end-0 translate-middle-y me-3"
            style={{ color: 'var(--hv-text-secondary)' }}
            onClick={() => onSearchChange?.('')}
            aria-label="Clear search"
          >
            <FiX size={15} />
          </button>
        )}
      </div>

      <div className="d-flex align-items-center gap-2 flex-wrap">
        {filters.map((f, idx) => (
          <select
            key={idx}
            className="form-select w-auto"
            value={f.value}
            onChange={(e) => f.onChange?.(e.target.value)}
            aria-label={f.label || 'Filter'}
          >
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
        {actions}
      </div>
    </div>
  );
};

export default SearchFilter;
