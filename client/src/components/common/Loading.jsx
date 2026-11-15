import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin', className)} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading Tropical High School…' }) {
  return (
    <div className="grid min-h-[65vh] place-items-center px-6 py-24" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="relative grid h-16 w-16 place-items-center rounded-full border border-forest-900/15 bg-white font-display text-lg text-forest-800 shadow-soft">
          THS
          <span className="absolute bottom-2 right-2 h-2 w-2 animate-pulse rounded-full bg-gold-400" />
        </span>
        <span className="text-sm text-forest-900/55">{label}</span>
      </div>
    </div>
  );
}

export function SectionLoader({ rows = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading content">
      {Array.from({ length: rows * 3 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white p-4">
          <div className="skeleton aspect-[4/3] rounded-3xl" />
          <div className="skeleton mt-5 h-4 w-24 rounded-full" />
          <div className="skeleton mt-3 h-6 w-4/5 rounded-full" />
          <div className="skeleton mt-3 h-4 w-full rounded-full" />
          <div className="skeleton mt-2 h-4 w-2/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, className }) {
  return (
    <div className={cn('rounded-4xl border border-red-200 bg-red-50/60 p-8 text-center sm:p-10', className)} role="alert">
      <AlertTriangle className="mx-auto h-8 w-8 text-red-500" aria-hidden="true" />
      <h2 className="mt-4 text-2xl">{title}</h2>
      {message ? <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-red-800/80">{message}</p> : null}
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn-outline btn-sm mt-6">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message, action = null, className }) {
  return (
    <div className={cn('rounded-4xl border border-dashed border-forest-900/20 bg-white/60 p-10 text-center', className)}>
      <Inbox className="mx-auto h-8 w-8 text-forest-900/30" aria-hidden="true" />
      <h2 className="mt-4 text-2xl">{title}</h2>
      {message ? <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-forest-900/60">{message}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
