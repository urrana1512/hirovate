import { useState, useMemo } from 'react';
import { FiChevronUp, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import EmptyState from './EmptyState';

const DataTable = ({
  columns = [],
  data = [],
  keyField = '_id',
  pageSize = 10,
  emptyTitle = 'No data available',
  emptyDescription = 'There are no matching records right now.',
  onRowClick = null,
  className = ''
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  const handleSort = (col) => {
    if (!col.sortable) return;
    const key = col.sortKey || col.key;
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setPage(1);
  };

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      const aVal = sortConfig.key.split('.').reduce((o, k) => o?.[k], a);
      const bVal = sortConfig.key.split('.').reduce((o, k) => o?.[k], b);
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [data, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={`hv-card overflow-hidden ${className}`}>
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              {columns.map((col, idx) => {
                const isSorted = sortConfig.key === (col.sortKey || col.key);
                return (
                  <th
                    key={col.key || idx}
                    onClick={() => handleSort(col)}
                    className={`${col.sortable ? 'cursor-pointer user-select-none' : ''} ${col.headerClassName || ''}`}
                  >
                    <span className="d-inline-flex align-items-center gap-1">
                      {col.header}
                      {col.sortable && isSorted && (
                        sortConfig.direction === 'asc' ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, rIdx) => (
              <tr
                key={row[keyField] || rIdx}
                onClick={() => onRowClick?.(row)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                {columns.map((col, cIdx) => (
                  <td key={col.key || cIdx} className={col.cellClassName || ''}>
                    {col.render ? col.render(row, rIdx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div
          className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 px-3 py-2.5 border-top small"
          style={{ color: 'var(--hv-text-secondary)', backgroundColor: 'var(--hv-elevated)' }}
        >
          <span className="font-mono">
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sortedData.length)} of {sortedData.length}
          </span>
          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <FiChevronLeft size={14} />
            </button>
            <span className="px-2 font-mono">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <FiChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
