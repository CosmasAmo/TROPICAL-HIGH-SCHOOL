import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import Seo from '../components/common/Seo';
import SmartImage from '../components/common/SmartImage';
import Breadcrumbs from '../components/common/Breadcrumbs';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import EventCard from '../components/public/EventCard';
import { ErrorState, PageLoader } from '../components/common/Loading';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { absoluteUrl, formatEventDates } from '../lib/utils';

function pad(number) {
  return String(number).padStart(2, '0');
}

function toIcsDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(
    date.getUTCMinutes(),
  )}${pad(date.getUTCSeconds())}Z`;
}

function escapeIcs(value = '') {
  return String(value).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

function downloadCalendar(event) {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  if (Number.isNaN(start.getTime())) {
    toast.error('This event does not have a valid start date.');
    return;
  }
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tropical High School//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:ths-event-${event.id}@tropicalhighschoolidudi.ac.ug`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.summary || event.description || '')}`,
    `LOCATION:${escapeIcs(event.location || 'Tropical High School, Idudi, Bugweri District, Uganda')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${event.slug || 'tropical-high-school-event'}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  toast.success('Calendar file downloaded.');
}

export default function EventDetail() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get(`/events/${encodeURIComponent(slug)}`);
    return response.data;
  }, [slug]);

  const event = data?.event;
  const related = data?.related || [];

  if (loading) return <PageLoader label="Opening the event…" />;

  if (error || !event) {
    return (
      <div className="container-page py-20 sm:py-28">
        <ErrorState
          title="This event could not be found"
          message={error || 'The event may have been moved or is no longer published.'}
          onRetry={reload}
        />
        <div className="mt-8 text-center">
          <Link to="/events" className="btn-primary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const start = event.startsAt ? new Date(event.startsAt) : null;
  const day = start ? new Intl.DateTimeFormat('en-GB', { day: '2-digit' }).format(start) : '--';
  const month = start ? new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(start) : '';
  const year = start ? new Intl.DateTimeFormat('en-GB', { year: 'numeric' }).format(start) : '';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(shareUrl);
  const shareText = encodeURIComponent(event.title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to the clipboard.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('The link could not be copied. Please copy it from the address bar.');
    }
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.summary || event.description || undefined,
    startDate: event.startsAt || undefined,
    endDate: event.endsAt || undefined,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: event.coverImageUrl ? [absoluteUrl(event.coverImageUrl)] : undefined,
    location: {
      '@type': 'Place',
      name: event.location || 'Tropical High School',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Idudi',
        addressRegion: 'Bugweri District',
        addressCountry: 'UG',
      },
    },
    organizer: {
      '@type': 'EducationalOrganization',
      name: 'Tropical High School',
      url: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  };

  return (
    <>
      <Seo
        title={event.title}
        description={event.summary || `An event at Tropical High School, Idudi: ${event.title}.`}
        image={event.coverImageUrl || undefined}
        path={`/events/${event.slug}`}
        type="article"
        jsonLd={jsonLd}
      />

      {/* Header */}
      <header className="relative overflow-hidden bg-forest-950 pb-20 pt-8 text-cream sm:pb-24 sm:pt-10">
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 -top-40 h-[32rem] w-[32rem] rounded-full bg-forest-700/35 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-40 left-1/4 h-[24rem] w-[24rem] rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />

        <div className="container-page relative">
          <Breadcrumbs light items={[{ label: 'Events', to: '/events' }, { label: 'Event details' }]} />

          <div className="mt-10 grid gap-8 lg:grid-cols-[8.5rem_minmax(0,1fr)] lg:items-start lg:gap-10">
            <div className="flex w-fit flex-col items-center rounded-3xl border border-gold-400/30 bg-gold-400/10 px-6 py-4 text-center">
              <span className="font-display text-5xl leading-none text-gold-200">{day}</span>
              <span className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-cream/65">{month}</span>
              <span className="mt-0.5 text-[0.65rem] uppercase tracking-[0.16em] text-cream/40">{year}</span>
            </div>

            <div>
              <p className="eyebrow eyebrow-light">School event</p>
              <h1 className="mt-4 max-w-4xl text-3xl leading-[1.08] text-cream sm:text-5xl">{event.title}</h1>
              {event.summary ? <p className="mt-5 max-w-2xl text-base leading-8 text-cream/60">{event.summary}</p> : null}

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-cream/45">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                  {formatEventDates(event.startsAt, event.endsAt)}
                </span>
                {event.location ? (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                    {event.location}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Cover */}
      <div className="container-page -mt-12 sm:-mt-16">
        <div className="mx-auto max-w-5xl">
          <SmartImage
            src={event.coverImageUrl}
            alt={event.title}
            className="aspect-[16/9] rounded-4xl shadow-lift"
            priority
          />
        </div>
      </div>

      {/* Body */}
      <section className="py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
          <div className="mx-auto w-full max-w-3xl lg:mx-0">
            <p className="eyebrow">About this event</p>
            {event.description ? (
              <RichText text={event.description} className="mt-5" />
            ) : (
              <p className="mt-5 text-[1.02rem] leading-8 text-forest-900/70">
                {event.summary || 'The school office will publish more details about this event shortly.'}
              </p>
            )}

            <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-forest-900/10 pt-6">
              <button type="button" onClick={() => downloadCalendar(event)} className="btn-primary btn-sm">
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to calendar
              </button>
              <a
                href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-outline btn-sm"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Share on WhatsApp
              </a>
              <button type="button" onClick={copyLink} className="btn-outline btn-sm">
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>

            <div className="mt-8">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest-700 transition hover:gap-3 hover:text-forest-950"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                All events
              </Link>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-forest-900/45">Event details</p>
              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-forest-900/45">Date</dt>
                    <dd className="mt-0.5 font-medium leading-6 text-forest-950">{formatEventDates(event.startsAt, event.endsAt)}</dd>
                  </div>
                </div>
                {event.location ? (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-forest-900/45">Location</dt>
                      <dd className="mt-0.5 font-medium leading-6 text-forest-950">{event.location}</dd>
                    </div>
                  </div>
                ) : null}
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-forest-900/45">Please note</dt>
                    <dd className="mt-0.5 text-xs leading-6 text-forest-900/60">
                      Confirm the date and time with the school office before travelling.
                    </dd>
                  </div>
                </div>
              </dl>
              <button type="button" onClick={() => downloadCalendar(event)} className="btn-outline btn-sm mt-5 w-full">
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Save the date
              </button>
            </div>

            <div className="rounded-3xl border border-forest-900/10 bg-forest-950 p-5 text-cream">
              <Share2 className="h-5 w-5 text-gold-300" aria-hidden="true" />
              <p className="mt-3 font-display text-lg leading-snug text-cream">Questions about this event?</p>
              <p className="mt-2 text-xs leading-6 text-cream/55">
                The school office can confirm details and help with directions to the campus.
              </p>
              <Link to="/contact" className="btn-gold btn-sm mt-4 w-full">
                Contact the school
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length ? (
        <section className="bg-white py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="More dates"
              title="Other events at the school."
              action={
                <Link to="/events" className="btn-outline btn-sm">
                  All events
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {related.map((item) => (
                <EventCard key={item.id} event={item} className="h-full" />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
