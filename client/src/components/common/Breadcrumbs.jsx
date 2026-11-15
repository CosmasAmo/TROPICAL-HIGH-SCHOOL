import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export default function Breadcrumbs({ items = [], light = false, className }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex flex-wrap items-center gap-2 text-xs', className)}>
      <Link
        to="/"
        className={cn(
          'inline-flex items-center gap-1.5 transition',
          light ? 'text-cream/60 hover:text-cream' : 'text-forest-900/50 hover:text-forest-900',
        )}
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          <ChevronRight className={cn('h-3.5 w-3.5', light ? 'text-cream/30' : 'text-forest-900/25')} aria-hidden="true" />
          {item.to ? (
            <Link
              to={item.to}
              className={cn('transition', light ? 'text-cream/60 hover:text-cream' : 'text-forest-900/50 hover:text-forest-900')}
            >
              {item.label}
            </Link>
          ) : (
            <span className={cn('font-medium', light ? 'text-cream/90' : 'text-forest-900/75')}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
