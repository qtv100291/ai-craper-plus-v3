import './Pagination.css';

export default function Pagination({ currentPage, totalPages, totalArticles, onPageChange }) {
  if (totalPages <= 1) return null;

  // Build page numbers to display: always show first, last, and neighbors of current
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      // Expand to fill maxVisible
      if (currentPage <= 3) {
        end = Math.min(totalPages - 1, maxVisible);
      } else if (currentPage >= totalPages - 2) {
        start = Math.max(2, totalPages - maxVisible + 1);
      }

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="pagination">
      <span className="pagination-info">
        {totalArticles} article{totalArticles !== 1 ? 's' : ''} · page {currentPage} of{' '}
        {totalPages}
      </span>

      <div className="pagination-buttons">
        <button
          className="page-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ‹ Prev
        </button>

        {pageNumbers.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="page-dots">
              …
            </span>
          ) : (
            <button
              key={p}
              className={`page-btn page-num ${p === currentPage ? 'page-active' : ''}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          )
        )}

        <button
          className="page-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next ›
        </button>
      </div>
    </div>
  );
}
