import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Loader2, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ADMISSION_STATUS, CONTACT_STATUS } from '../../lib/constants';

export function AdminPageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={cn('flex flex-col gap-5 border-b border-forest-900/10 pb-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-forest-600">{eyebrow}</p> : null}
        <h1 className="mt-2 text-2xl leading-tight sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-forest-900/60">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function FormField({ label, htmlFor, hint, error, required, children, className }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="admin-label">
          {label}
          {required ? <span className="ml-1 text-red-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{hint}</p> : null}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Toggle({ checked, onChange, label, description, disabled = false, id }) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-forest-900/10 bg-forest-50/40 px-4 py-3">
      <span className="min-w-0">
        <label htmlFor={inputId} className="block cursor-pointer text-sm font-medium text-forest-950">
          {label}
        </label>
        {description ? <span className="mt-0.5 block text-xs leading-5 text-forest-900/50">{description}</span> : null}
      </span>
      <button
        id={inputId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-1 disabled:opacity-50',
          checked ? 'border-forest-700 bg-forest-700' : 'border-forest-900/20 bg-white',
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 transform rounded-full shadow-sm transition',
            checked ? 'translate-x-6 bg-white' : 'translate-x-1 bg-forest-900/35',
          )}
        />
      </button>
    </div>
  );
}

export function StatusBadge({ status, type = 'contact' }) {
  const map = type === 'admission' ? ADMISSION_STATUS : CONTACT_STATUS;
  const item = map[status] || { label: status || 'Unknown', tone: 'bg-slate-100 text-slate-600 border-slate-200' };
  return (
    <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em]', item.tone)}>
      {item.label}
    </span>
  );
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', className }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      const first = panelRef.current?.querySelector('input, textarea, select, button');
      (first || panelRef.current)?.focus();
    }, 60);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-forest-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose?.();
          }}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(
              'flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-forest-900/10 bg-white shadow-lift outline-none sm:max-h-[88vh] sm:rounded-3xl',
              widths[size] || widths.md,
              className,
            )}
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-forest-900/10 px-5 py-4 sm:px-6">
              <div>
                {title ? (
                  <h2 id={titleId} className="text-xl leading-tight">
                    {title}
                  </h2>
                ) : null}
                {description ? (
                  <p id={descriptionId} className="mt-1 text-sm leading-6 text-forest-900/55">
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-forest-900/10 text-forest-900/60 transition hover:bg-forest-50 hover:text-forest-950"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            {footer ? <div className="border-t border-forest-900/10 bg-forest-50/50 px-5 py-4 sm:px-6">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  busy = false,
}) {
  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="btn-outline btn-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn btn-sm bg-red-600 text-white hover:bg-red-700"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {confirmLabel}
          </button>
        </div>
      }
    >
      <div className="flex gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="text-sm leading-6 text-forest-900/70">{message}</p>
      </div>
    </Modal>
  );
}

export function InlineSpinner({ className }) {
  return <Loader2 className={cn('h-4 w-4 animate-spin', className)} aria-hidden="true" />;
}

export function HelpNote({ children, tone = 'info', className }) {
  const tones = {
    info: 'border-forest-900/10 bg-forest-50/70 text-forest-900/65',
    warning: 'border-amber-200 bg-amber-50 text-amber-900/80',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900/80',
  };
  return <p className={cn('rounded-xl border px-4 py-3 text-xs leading-6', tones[tone] || tones.info, className)}>{children}</p>;
}

export function TableEmpty({ colSpan, children = 'Nothing to show yet.' }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-forest-900/45">
        {children}
      </td>
    </tr>
  );
}

export function AdminStatCard({ label, value, note, icon: Icon, to }) {
  const inner = (
    <div className="admin-card p-5 transition duration-200 hover:border-forest-900/20 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">{label}</p>
        {Icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold leading-none text-forest-950">{value}</p>
      {note ? <p className="mt-2 text-xs leading-5 text-forest-900/55">{note}</p> : null}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 rounded-3xl">
        {inner}
      </Link>
    );
  }
  return inner;
}
