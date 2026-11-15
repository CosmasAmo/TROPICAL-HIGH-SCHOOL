import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

function pageWindow(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((item) => item >= 1 && item <= totalPages).sort((a, b) => a - b);
}

export default function Pagination({ page = 1, totalPages = 1, onChange, className, label = 'Pagination' }) {
  if (!totalPages || totalPages <= 1) return null;
  const pages = pageWindow(page, totalPages);

  return (
    <nav aria-label={label} className={cn('flex flex-wrap items-center justify-center gap-2', className)}>
      <button
        type="button"
        onClick={() => onChange?.(page - 1)}
        disabled={page <= 1}
        className="inline-flex h-10 items-center gap-1 rounded-full border border-forest-900/15 bg-white px-4 text-xs font-semibold text-forest-900 transition hover:border-forest-800 disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Previous
      </button>

      {pages.map((item, index) => {
        const previous = pages[index - 1];
        return (
          <span key={item} className="flex items-center gap-2">
            {previous && item - previous > 1 ? <span className="px-1 text-forest-900/35">…</span> : null}
            <button
              type="button"
              onClick={() => onChange?.(item)}
              aria-current={item === page ? 'page' : undefined}
              className={cn(
                'h-10 min-w-10 rounded-full border px-3 text-xs font-semibold transition',
                item === page
                  ? 'border-forest-800 bg-forest-800 text-cream'
                  : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800',
              )}
            >
              {item}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={() => onChange?.(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex h-10 items-center gap-1 rounded-full border border-forest-900/15 bg-white px-4 text-xs font-semibold text-forest-900 transition hover:border-forest-800 disabled:pointer-events-none disabled:opacity-40"
      >
        Next
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </nav>
  );
}
