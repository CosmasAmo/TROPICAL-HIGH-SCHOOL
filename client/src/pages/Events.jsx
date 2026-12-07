import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, Search, X } from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import Pagination from '../components/common/Pagination';
import { EmptyState, ErrorState } from '../components/common/Loading';
import EventCard from '../components/public/EventCard';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData, useDebouncedValue } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { cn, pluralize } from '../lib/utils';
import { SITE_IMAGES } from '../lib/siteImages';

const SCOPES = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past events' },
  { value: 'all', label: 'All events' },
];

function EventSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2" role="status" aria-label="Loading events">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="grid overflow-hidden rounded-4xl border border-forest-900/10 bg-white sm:grid-cols-[0.9fr_1.1fr]">
          <div className="skeleton min-h-48" />
          <div className="p-6">
            <div className="skeleton h-3 w-32 rounded-full" />
            <div className="skeleton mt-4 h-6 w-4/5 rounded-full" />
            <div className="skeleton mt-3 h-4 w-full rounded-full" />
            <div className="skeleton mt-2 h-4 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Events() {
  const { settings } = useSettings();
  const page = settings?.events_page || {};
  const [params, setParams] = useSearchParams();

  const query = params.get('q') || '';
  const scope = SCOPES.some((item) => item.value === params.get('scope')) ? params.get('scope') : 'upcoming';
  const currentPage = Math.max(1, Number(params.get('page')) || 1);

  const [searchText, setSearchText] = useState(query);
  const debouncedSearch = useDebouncedValue(searchText, 400);

  useEffect(() => {
    setSearchText(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    const nextQuery = debouncedSearch.trim();
    if (nextQuery === query) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (nextQuery) next.set('q', nextQuery);
        else next.delete('q');
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, query, setParams]);

  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get('/events', {
      params: { limit: 8, page: currentPage, scope, q: query || undefined },
    });
    return {
      events: response?.data?.events || [],
      pagination: response?.data?.pagination || null,
    };
  }, [scope, query, currentPage]);

  const events = data?.events || [];
  const pagination = data?.pagination;

  const changeScope = (nextScope) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextScope === 'upcoming') next.delete('scope');
      else next.set('scope', nextScope);
      next.delete('page');
      return next;
    });
  };

  const clearSearch = () => {
    setSearchText('');
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('q');
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  const changePage = (nextPage) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage <= 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });
    window.setTimeout(() => {
      document.getElementById('event-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <>
      <Seo
        title="School Events and Key Dates"
        description="Upcoming and past events at Tropical High School, Idudi. School dates and events are published here by the school office."
        path="/events"
        image={SITE_IMAGES.schoolDinner}
      />

      <PageHero
        eyebrow={page.eyebrow || 'School events'}
        title={page.heading || 'Dates to look forward to.'}
        intro={
          page.intro ||
          'Events, gatherings and key dates from the Tropical High School community. The school office publishes dates here as they are confirmed.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.schoolDinner}
        imageAlt={page.hero_image_alt || 'Tropical High School student community event and gathering'}
        breadcrumbs={[{ label: 'Events' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#event-results" className="btn-gold">
            Browse events
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/news" className="btn-ghost-light">
            Read the news
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section id="event-results" className="scroll-mt-24 py-14 sm:py-20">
        <div className="container-page">
          <div className="rounded-4xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Event period">
                {SCOPES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={scope === item.value}
                    onClick={() => changeScope(item.value)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-xs font-semibold transition',
                      scope === item.value
                        ? 'border-forest-800 bg-forest-800 text-cream'
                        : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <label htmlFor="events-search" className="sr-only">
                  Search events
                </label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/35" aria-hidden="true" />
                <input
                  id="events-search"
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  className="input pl-11 pr-11"
                  placeholder="Search events"
                  autoComplete="off"
                />
                {searchText ? (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-forest-900/40 transition hover:bg-forest-50 hover:text-forest-900"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-4">
              <p className="text-xs text-forest-900/50" aria-live="polite">
                {loading
                  ? 'Loading events…'
                  : `${pluralize(pagination?.total ?? events.length, 'event')} ${
                      scope === 'upcoming' ? 'coming up' : scope === 'past' ? 'in the archive' : 'in total'
                    }${query ? ` matching “${query}”` : ''}`}
              </p>
              <Link to="/contact" className="text-xs font-semibold text-forest-700 hover:text-forest-950">
                Ask about a school date
              </Link>
            </div>
          </div>

          <div className="mt-10">
            {loading ? (
              <EventSkeleton />
            ) : error ? (
              <ErrorState title="Events could not be loaded" message={error} onRetry={reload} />
            ) : events.length ? (
              <>
                <div className="grid gap-6 lg:grid-cols-2">
                  {events.map((event, index) => (
                    <Reveal key={event.id} delay={index * 0.04}>
                      <EventCard event={event} className="h-full" />
                    </Reveal>
                  ))}
                </div>
                <Pagination
                  className="mt-12"
                  page={pagination?.page || currentPage}
                  totalPages={pagination?.totalPages || 1}
                  onChange={changePage}
                  label="Events pagination"
                />
              </>
            ) : (
              <EmptyState
                title={
                  query
                    ? 'No events match your search'
                    : scope === 'upcoming'
                      ? 'No upcoming events are published'
                      : scope === 'past'
                        ? 'No past events are published'
                        : 'Events will appear here'
                }
                message={
                  query
                    ? 'Try a different search term, or switch between upcoming and past events.'
                    : 'The school office publishes events and key dates here as they are confirmed. Please contact the school for the current calendar.'
                }
                action={
                  query ? (
                    <button type="button" onClick={clearSearch} className="btn-primary btn-sm">
                      Clear search
                    </button>
                  ) : scope !== 'all' ? (
                    <button type="button" onClick={() => changeScope('all')} className="btn-primary btn-sm">
                      View all events
                    </button>
                  ) : (
                    <Link to="/contact" className="btn-primary btn-sm">
                      Contact the school
                    </Link>
                  )
                }
              />
            )}
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-gold-400/30 bg-gold-50/50 px-5 py-4 text-sm leading-7 text-forest-900/65 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5">
              <Clock className="mt-1 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              Dates and times published here are confirmed by the school office. Please confirm details before travelling or
              making arrangements.
            </p>
            <Link to="/contact" className="btn-outline btn-sm shrink-0">
              Contact the office
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
