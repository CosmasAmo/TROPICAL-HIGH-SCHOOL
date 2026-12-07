import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, Newspaper, Search, X } from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import SmartImage from '../components/common/SmartImage';
import Pagination from '../components/common/Pagination';
import { EmptyState, ErrorState } from '../components/common/Loading';
import NewsCard from '../components/public/NewsCard';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData, useDebouncedValue } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';
import { cn, formatDate, pluralize } from '../lib/utils';

function FeaturedArticle({ article }) {
  return (
    <article className="group grid overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:shadow-lift lg:grid-cols-[1.15fr_0.85fr]">
      <Link to={`/news/${article.slug}`} className="relative block overflow-hidden">
        <SmartImage
          src={article.coverImageUrl}
          alt={article.coverImageAlt || article.title}
          className="h-full min-h-64 w-full lg:aspect-auto"
          imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.03]"
          priority
        />
        <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-forest-800 shadow-sm backdrop-blur">
          Featured story
        </span>
      </Link>
      <div className="flex flex-col justify-center p-7 sm:p-9">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-forest-900/45">
          {article.category ? <span className="text-forest-700">{article.category.name}</span> : null}
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={article.publishedAt || article.createdAt}>
              {formatDate(article.publishedAt || article.createdAt)}
            </time>
          </span>
        </div>
        <h2 className="mt-4 text-3xl leading-[1.1] sm:text-[2.35rem]">
          <Link to={`/news/${article.slug}`} className="transition hover:text-forest-700">
            {article.title}
          </Link>
        </h2>
        {article.excerpt ? <p className="mt-4 text-sm leading-7 text-forest-900/60">{article.excerpt}</p> : null}
        <Link
          to={`/news/${article.slug}`}
          className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 transition hover:gap-3 hover:text-forest-950"
        >
          Read the story
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function NewsSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading news">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white">
          <div className="skeleton aspect-[4/3]" />
          <div className="p-6">
            <div className="skeleton h-3 w-24 rounded-full" />
            <div className="skeleton mt-4 h-6 w-4/5 rounded-full" />
            <div className="skeleton mt-3 h-4 w-full rounded-full" />
            <div className="skeleton mt-2 h-4 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function News() {
  const { settings } = useSettings();
  const page = withDefaults('news_page', settings?.news_page);
  const [params, setParams] = useSearchParams();

  const query = params.get('q') || '';
  const category = params.get('category') || '';
  const currentPage = Math.max(1, Number(params.get('page')) || 1);

  const [searchText, setSearchText] = useState(query);
  const debouncedSearch = useDebouncedValue(searchText, 400);

  useEffect(() => {
    setSearchText(query);
    // Only mirror genuine URL changes such as back/forward navigation.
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
    const [articlesResponse, categoriesResponse] = await Promise.all([
      api.get('/news', {
        params: {
          limit: 9,
          page: currentPage,
          q: query || undefined,
          category: category || undefined,
        },
      }),
      api.get('/news/categories'),
    ]);
    return {
      articles: articlesResponse.data.data.articles || [],
      pagination: articlesResponse.data.data.pagination || null,
      categories: categoriesResponse.data.data.categories || [],
    };
  }, [query, category, currentPage]);

  const articles = data?.articles || [];
  const pagination = data?.pagination;
  const categories = data?.categories || [];
  const featured =
    currentPage === 1 && !query && !category ? articles.find((article) => article.isFeatured) || null : null;
  const rest = featured ? articles.filter((article) => article.id !== featured.id) : articles;
  const hasFilters = Boolean(query || category);

  const changeCategory = (slug) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (slug) next.set('category', slug);
      else next.delete('category');
      next.delete('page');
      return next;
    });
  };

  const clearFilters = () => {
    setSearchText('');
    setParams({}, { replace: true });
  };

  const changePage = (nextPage) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage <= 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });
    window.setTimeout(() => {
      document.getElementById('news-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <>
      <Seo
        title="News and Announcements"
        description="News, announcements and academic updates from Tropical High School, Idudi, Bugweri District. Read the latest stories from the school community."
        path="/news"
        image={SITE_IMAGES.campusWalkway}
      />

      <PageHero
        eyebrow={page.eyebrow || 'News & events'}
        title={page.heading || 'What is happening at Tropical High School.'}
        intro={
          page.intro ||
          'Announcements, academic updates and news from the school community. School events and key dates will appear here as they are published.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.campusWalkway}
        imageAlt="Tropical High School campus in Idudi, Bugweri District"
        breadcrumbs={[{ label: 'News' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#news-results" className="btn-gold">
            Read the latest
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/events" className="btn-ghost-light">
            School events
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section id="news-results" className="scroll-mt-24 py-14 sm:py-20">
        <div className="container-page">
          <div className="rounded-4xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <label htmlFor="news-search" className="sr-only">
                  Search news
                </label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/35" aria-hidden="true" />
                <input
                  id="news-search"
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  className="input pl-11 pr-11"
                  placeholder="Search news and announcements"
                  autoComplete="off"
                />
                {searchText ? (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-forest-900/40 transition hover:bg-forest-50 hover:text-forest-900"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => changeCategory('')}
                  className={cn(
                    'rounded-full border px-4 py-2 text-xs font-semibold transition',
                    !category
                      ? 'border-forest-800 bg-forest-800 text-cream'
                      : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800',
                  )}
                >
                  All stories
                </button>
                {categories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => changeCategory(item.slug)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-xs font-semibold transition',
                      category === item.slug
                        ? 'border-forest-800 bg-forest-800 text-cream'
                        : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800',
                    )}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-4">
              <p className="text-xs text-forest-900/50" aria-live="polite">
                {loading
                  ? 'Loading stories…'
                  : `${pluralize(pagination?.total ?? articles.length, 'story', 'stories')}${
                      query ? ` matching “${query}”` : ''
                    }${category ? ` in ${categories.find((item) => item.slug === category)?.name || category}` : ''}`}
              </p>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-forest-700 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-950"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-10">
            {loading ? (
              <NewsSkeleton />
            ) : error ? (
              <ErrorState title="News could not be loaded" message={error} onRetry={reload} />
            ) : articles.length ? (
              <>
                {featured ? (
                  <Reveal>
                    <FeaturedArticle article={featured} />
                  </Reveal>
                ) : null}

                {rest.length ? (
                  <div className={cn('grid gap-6 md:grid-cols-2 lg:grid-cols-3', featured && 'mt-8')}>
                    {rest.map((article, index) => (
                      <Reveal key={article.id} delay={index * 0.04}>
                        <NewsCard article={article} />
                      </Reveal>
                    ))}
                  </div>
                ) : null}

                <Pagination
                  className="mt-12"
                  page={pagination?.page || currentPage}
                  totalPages={pagination?.totalPages || 1}
                  onChange={changePage}
                  label="News pagination"
                />
              </>
            ) : (
              <EmptyState
                title={hasFilters ? 'No stories match your search' : 'News will appear here'}
                message={
                  hasFilters
                    ? 'Try a different search term or category, or clear the filters to see every published story.'
                    : 'The school will publish news and announcements here. Please check back soon or contact the school office.'
                }
                action={
                  hasFilters ? (
                    <button type="button" onClick={clearFilters} className="btn-primary btn-sm">
                      Clear filters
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
        </div>
      </section>

      {/* Events CTA */}
      <section className="bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-6 rounded-4xl border border-forest-900/10 bg-cream/60 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-800 text-cream">
                <Newspaper className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl">Looking for school events?</h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-forest-900/60">
                  Upcoming and past events are listed separately, with dates, times and locations published by the school office.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/events" className="btn-primary btn-sm">
                View events
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-outline btn-sm">
                Contact the school
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
