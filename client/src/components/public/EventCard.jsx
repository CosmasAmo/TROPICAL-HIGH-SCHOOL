import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { cn, formatEventDates } from '../../lib/utils';

export default function EventCard({ event, className }) {
  const start = event?.startsAt ? new Date(event.startsAt) : null;
  const day = start ? new Intl.DateTimeFormat('en-GB', { day: '2-digit' }).format(start) : '--';
  const month = start ? new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(start) : '';

  return (
    <article
      className={cn(
        'group grid overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift sm:grid-cols-[0.9fr_1.1fr]',
        className,
      )}
    >
      <Link to={`/events/${event.slug}`} className="relative block overflow-hidden">
        <SmartImage
          src={event.coverImageUrl}
          alt={event.title}
          className="h-full min-h-48 w-full"
          imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 flex w-14 flex-col items-center rounded-2xl bg-white/95 px-2 py-2 text-center shadow-sm backdrop-blur">
          <span className="font-display text-2xl leading-none text-forest-900">{day}</span>
          <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-900/50">{month}</span>
        </span>
      </Link>
      <div className="flex flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-forest-900/45">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {formatEventDates(event.startsAt, event.endsAt)}
          </span>
          {event.location ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {event.location}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 text-xl leading-snug">
          <Link to={`/events/${event.slug}`} className="transition hover:text-forest-700">
            {event.title}
          </Link>
        </h3>
        {event.summary ? <p className="mt-3 line-clamp-2 text-sm leading-7 text-forest-900/60">{event.summary}</p> : null}
        <div className="mt-auto pt-5">
          <Link
            to={`/events/${event.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 transition group-hover:gap-2.5 hover:text-forest-900"
          >
            Event details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
