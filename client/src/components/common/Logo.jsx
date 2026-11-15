import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useSettings } from '../../contexts/SettingsContext';

export default function Logo({ light = false, compact = false, className, to = '/' }) {
  const { profile } = useSettings();
  const name = profile?.name || 'Tropical High School';
  const shortName = profile?.shortName || 'THS';
  const logoUrl = profile?.logoUrl;

  return (
    <Link to={to} className={cn('group inline-flex items-center gap-3', className)} aria-label={`${name} home`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${name} badge`}
          className="h-11 w-11 rounded-full object-contain"
          width="44"
          height="44"
        />
      ) : (
        <span
          className={cn(
            'relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border font-display text-[0.95rem] font-medium tracking-tight transition duration-500 ease-editorial group-hover:-rotate-3',
            light ? 'border-cream/30 bg-cream/10 text-cream' : 'border-forest-900/20 bg-forest-800 text-cream',
          )}
          aria-hidden="true"
        >
          {shortName.slice(0, 3)}
          <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-gold-400" />
        </span>
      )}
      {!compact && (
        <span className="leading-none">
          <span
            className={cn(
              'block font-display text-[1.18rem] font-medium tracking-tight',
              light ? 'text-cream' : 'text-forest-950',
            )}
          >
            Tropical High School
          </span>
          <span
            className={cn(
              'mt-1 block text-[0.58rem] font-semibold uppercase tracking-[0.24em]',
              light ? 'text-cream/60' : 'text-forest-900/50',
            )}
          >
            Idudi · Bugweri · Uganda
          </span>
        </span>
      )}
    </Link>
  );
}
