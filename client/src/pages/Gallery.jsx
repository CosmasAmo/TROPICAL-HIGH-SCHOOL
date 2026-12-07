import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Camera, Expand, Images } from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import SmartImage from '../components/common/SmartImage';
import Pagination from '../components/common/Pagination';
import { EmptyState, ErrorState } from '../components/common/Loading';
import GalleryLightbox from '../components/public/GalleryLightbox';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { cn, pluralize } from '../lib/utils';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

const TILE_RATIOS = [
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-square',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[4/5]',
];

function GallerySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading gallery">
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-3xl border border-forest-900/10 bg-white">
          <div className={cn('skeleton w-full', TILE_RATIOS[index % TILE_RATIOS.length])} />
          <div className="space-y-3 p-5">
            <div className="skeleton h-5 w-3/4 rounded-full" />
            <div className="skeleton h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Gallery() {
  const { settings } = useSettings();
  const page = withDefaults('gallery_page', settings?.gallery_page);
  const [params, setParams] = useSearchParams();

  const category = params.get('category') || '';
  const currentPage = Math.max(1, Number(params.get('page')) || 1);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get('/gallery', {
      params: {
        page: currentPage,
        limit: 24,
        category: category || undefined,
      },
    });
    return {
      images: response.data.images || [],
      categories: response.data.categories || [],
      pagination: response.data.pagination || null,
    };
  }, [category, currentPage]);

  const images = data?.images || [];
  const categories = data?.categories || [];
  const pagination = data?.pagination;

  useEffect(() => {
    setLightboxIndex(-1);
  }, [category, currentPage]);

  const changeCategory = (slug) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (slug) next.set('category', slug);
      else next.delete('category');
      next.delete('page');
      return next;
    });
  };

  const changePage = (nextPage) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage <= 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });
    window.setTimeout(() => {
      document.getElementById('gallery-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const activeCategory = categories.find((item) => item.slug === category);
  const total = pagination?.total ?? images.length;

  return (
    <>
      <Seo
        title="School Gallery"
        description="Photographs from Tropical High School, Idudi, Bugweri District. Browse moments from school life, campus, events and the school community in our gallery."
        path="/gallery"
        image={SITE_IMAGES.olevelLineup}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Gallery'}
        title={page.heading || 'Life at Tropical High School.'}
        intro={
          page.intro ||
          'A growing collection of photographs from the school. Images are organised by category and can be viewed in full screen.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.campusWalkway}
        imageAlt="Tropical High School campus, Idudi, Bugweri District"
        breadcrumbs={[{ label: 'Gallery' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#gallery-results" className="btn-gold">
            Browse the gallery
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/school-life" className="btn-ghost-light">
            Explore school life
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section id="gallery-results" className="scroll-mt-24 py-14 sm:py-20">
        <div className="container-page">
          <div className="rounded-4xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter photographs by category">
              <button
                type="button"
                onClick={() => changeCategory('')}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-semibold transition',
                  !category
                    ? 'border-forest-800 bg-forest-800 text-cream'
                    : 'border-forest-900/15 bg-white text-forest-900 hover:border-forest-800',
                )}
                aria-pressed={!category}
              >
                All photographs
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
                  aria-pressed={category === item.slug}
                >
                  {item.name}
                  {item.imageCount ? <span className="ml-2 opacity-60">{item.imageCount}</span> : null}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-4">
              <p className="text-xs text-forest-900/50" aria-live="polite">
                {loading ? 'Loading photographs…' : pluralize(total, 'photograph')}
                {activeCategory ? ` in ${activeCategory.name}` : ''}
              </p>
              <button
                type="button"
                onClick={reload}
                disabled={loading}
                className="text-xs font-semibold text-forest-700 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-950 disabled:opacity-40"
              >
                Refresh gallery
              </button>
            </div>
          </div>

          <div className="mt-10">
            {loading ? (
              <GallerySkeleton />
            ) : error ? (
              <ErrorState title="The gallery could not be loaded" message={error} onRetry={reload} />
            ) : images.length ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {images.map((image, index) => (
                    <Reveal key={image.id} delay={(index % 6) * 0.04}>
                      <figure className="group h-full overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift">
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(index)}
                          className="relative block w-full overflow-hidden bg-forest-100"
                          aria-label={`Open ${image.title} in full screen`}
                        >
                          <SmartImage
                            src={image.url}
                            alt={image.altText || image.title}
                            className={cn('w-full', TILE_RATIOS[index % TILE_RATIOS.length])}
                            imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
                          />
                          <span
                            className="absolute inset-0 bg-gradient-to-t from-forest-950/60 via-forest-950/0 to-transparent opacity-60 transition group-hover:opacity-90"
                            aria-hidden="true"
                          />
                          <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-cream/30 bg-forest-950/45 text-cream opacity-0 backdrop-blur transition group-hover:opacity-100">
                            <Expand className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </button>
                        <figcaption className="p-5">
                          <h2 className="text-lg leading-snug">{image.title}</h2>
                          {image.caption ? (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-forest-900/55">{image.caption}</p>
                          ) : null}
                          <p className="mt-3 inline-flex items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-forest-700">
                            <Camera className="h-3 w-3" aria-hidden="true" />
                            {image.category?.name || 'School life'}
                          </p>
                        </figcaption>
                      </figure>
                    </Reveal>
                  ))}
                </div>

                <Pagination
                  className="mt-12"
                  page={pagination?.page || currentPage}
                  totalPages={pagination?.totalPages || 1}
                  onChange={changePage}
                  label="Gallery pagination"
                />
              </>
            ) : (
              <EmptyState
                title={category ? 'No photographs in this category yet' : 'The gallery is being prepared'}
                message={
                  category
                    ? 'Photographs are added to this category by the school office. Try another category or view all photographs.'
                    : 'Photographs from the school will appear here once they are published. Please check back soon or contact the school office.'
                }
                action={
                  category ? (
                    <button type="button" onClick={() => changeCategory('')} className="btn-primary btn-sm">
                      View all photographs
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

          {page.note ? (
            <p className="mt-10 flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-white/60 px-5 py-4 text-xs leading-6 text-forest-900/50">
              <Images className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
              {page.note}
            </p>
          ) : null}
        </div>
      </section>

      <GalleryLightbox
        images={images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
