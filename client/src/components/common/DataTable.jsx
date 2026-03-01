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
