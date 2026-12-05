import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const getPageItems = (currentPage, lastPage) => {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const items = [1];
  let start = Math.max(2, currentPage - 1);
  let end = Math.min(lastPage - 1, currentPage + 1);
  if (start === 3) start = 2;
  if (end === lastPage - 2) end = lastPage - 1;

  if (start > 2) items.push('start-ellipsis');
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < lastPage - 1) items.push('end-ellipsis');
  items.push(lastPage);

  return items;
};

const Pagination = ({ pagination, onPageChange, loading = false, itemLabel = 'items' }) => {
  const currentPage = Math.max(1, Number(pagination?.current_page) || 1);
  const lastPage = Math.max(1, Number(pagination?.last_page) || 1);
  const perPage = Math.max(1, Number(pagination?.per_page) || 15);
  const total = Math.max(0, Number(pagination?.total) || 0);
  const firstItem = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const lastItem = Math.min(currentPage * perPage, total);

  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-sm text-text-muted" aria-live="polite">
        Showing <span className="font-medium text-text">{firstItem}–{lastItem}</span> of{' '}
        <span className="font-medium text-text">{total}</span> {itemLabel}
      </p>

      {lastPage > 1 && (
        <nav aria-label={`${itemLabel} pagination`} className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={loading || currentPage <= 1}
            aria-label="Previous page"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm text-text transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {getPageItems(currentPage, lastPage).map((page) => (
              typeof page === 'number' ? (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  disabled={loading || page === currentPage}
                  aria-label={`Page ${page}`}
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={`h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition ${
                    page === currentPage
                      ? 'bg-primary text-on-primary'
                      : 'text-text hover:bg-surface-2'
                  } disabled:cursor-default`}
                >
                  {page}
                </button>
              ) : (
                <span key={page} className="px-1 text-sm text-text-muted" aria-hidden="true">…</span>
              )
            ))}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={loading || currentPage >= lastPage}
            aria-label="Next page"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm text-text transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default Pagination;
