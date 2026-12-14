import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

/**
 * Reusable DataTable with built-in search, filter slots, sorting-friendly columns, and pagination.
 */
export default function DataTable({
  columns,
  data = [],
  loading = false,
  searchPlaceholder = 'Search records...',
  searchKeys = [],
  searchValue,
  onSearchChange,
  filters = null,
  pageSize = 8,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or add a new record.',
}) {
  const [internalSearch, setInternalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const isControlledSearch = typeof searchValue === 'string' && typeof onSearchChange === 'function';
  const query = isControlledSearch ? searchValue : internalSearch;

  const handleQueryChange = (val) => {
    setCurrentPage(1);
    if (isControlledSearch) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const filteredData = useMemo(() => {
    if (isControlledSearch || !query.trim() || searchKeys.length === 0) {
      return data;
    }
    const lower = query.toLowerCase().trim();
    return data.filter((row) =>
      searchKeys.some((key) => {
        const value = key.split('.').reduce((acc, part) => acc?.[part], row);
        return String(value ?? '').toLowerCase().includes(lower);
      })
    );
  }, [data, query, searchKeys, isControlledSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  return (
    <div className="card">
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </div>
        {filters && <div className="filter-group">{filters}</div>}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : paginatedData.length === 0 ? (
        <div className="empty-state">
          <Inbox size={40} />
          <h4>{emptyTitle}</h4>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>{emptyDescription}</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} style={col.headerStyle}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, idx) => (
                  <tr key={row._id || row.id || idx}>
                    {columns.map((col) => (
                      <td key={col.key} style={col.cellStyle}>
                        {col.render ? col.render(row, (safePage - 1) * pageSize + idx) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar">
            <span>
              Showing <strong>{(safePage - 1) * pageSize + 1}</strong> to{' '}
              <strong>{Math.min(safePage * pageSize, filteredData.length)}</strong> of{' '}
              <strong>{filteredData.length}</strong> entries
            </span>

            <div className="pagination-buttons">
              <button
                type="button"
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                .map((pageNum, index, arr) => {
                  const prev = arr[index - 1];
                  const showDots = prev && pageNum - prev > 1;
                  return (
                    <span key={pageNum} style={{ display: 'inline-flex', gap: 6 }}>
                      {showDots && <span style={{ padding: '4px 4px' }}>...</span>}
                      <button
                        type="button"
                        className={`page-btn ${safePage === pageNum ? 'active' : ''}`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    </span>
                  );
                })}
              <button
                type="button"
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
