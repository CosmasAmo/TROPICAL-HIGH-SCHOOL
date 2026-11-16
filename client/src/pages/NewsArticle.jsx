import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Facebook,
  Link2,
  MessageCircle,
  Twitter,
  UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import Seo from '../components/common/Seo';
import SmartImage from '../components/common/SmartImage';
import Breadcrumbs from '../components/common/Breadcrumbs';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import NewsCard from '../components/public/NewsCard';
import { ErrorState, PageLoader } from '../components/common/Loading';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { absoluteUrl, formatDate, readingTime } from '../lib/utils';

export default function NewsArticle() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get(`/news/${encodeURIComponent(slug)}`);
    return response.data;
  }, [slug]);

  const article = data?.article;
  const related = data?.related || [];
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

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

  if (loading) return <PageLoader label="Opening the story…" />;

  if (error || !article) {
    return (
      <div className="container-page py-20 sm:py-28">
        <ErrorState
          title="This story could not be found"
          message={error || 'The article may have been moved or is no longer published.'}
          onRetry={reload}
        />
        <div className="mt-8 text-center">
          <Link to="/news" className="btn-primary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to news
          </Link>
        </div>
      </div>
    );
  }

  const publishedAt = article.publishedAt || article.createdAt;
  const minutes = readingTime(article.content);
  const description = article.seoDescription || article.excerpt || undefined;
  const shareText = encodeURIComponent(article.title);
  const encodedUrl = encodeURIComponent(shareUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description,
    image: [absoluteUrl(article.coverImageUrl || '/uploads/school/hero.webp')],
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    author: { '@type': 'Organization', name: article.author || 'Tropical High School' },
    publisher: {
      '@type': 'EducationalOrganization',
      name: 'Tropical High School',
      logo: { '@type': 'ImageObject', url: absoluteUrl('/school-badge.png') },
    },
    mainEntityOfPage: shareUrl,
    articleSection: article.category?.name || 'News',
  };

  return (
    <>
      <Seo
        title={article.seoTitle || article.title}
        description={description}
        image={article.coverImageUrl || undefined}
        path={`/news/${article.slug}`}
        type="article"
        publishedAt={article.publishedAt || undefined}
        modifiedAt={article.updatedAt || undefined}
        jsonLd={jsonLd}
      />

      {/* Article header */}
      <header className="relative overflow-hidden bg-forest-950 pb-20 pt-8 text-cream sm:pb-24 sm:pt-10">
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 -top-40 h-[32rem] w-[32rem] rounded-full bg-forest-700/35 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-40 left-1/4 h-[24rem] w-[24rem] rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />

        <div className="container-page relative">
          <Breadcrumbs
            light
            items={[
              { label: 'News', to: '/news' },
              ...(article.category ? [{ label: article.category.name }] : []),
            ]}
          />

          <div className="mx-auto mt-10 max-w-4xl text-center">
            {article.category ? (
              <p className="inline-flex items-center rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-200">
                {article.category.name}
              </p>
            ) : null}
            <h1 className="mt-5 text-3xl leading-[1.08] text-cream sm:text-5xl lg:text-[3.5rem]">{article.title}</h1>
            {article.excerpt ? (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-cream/60">{article.excerpt}</p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-cream/45">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
              </span>
              <span className="inline-flex items-center gap-2">
                <UserRound className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                {article.author || 'School Administration'}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                {minutes} min read
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Cover */}
      <div className="container-page -mt-12 sm:-mt-16">
        <div className="mx-auto max-w-5xl">
          <SmartImage
            src={article.coverImageUrl}
            alt={article.coverImageAlt || article.title}
            className="aspect-[16/9] rounded-4xl shadow-lift"
            priority
          />
        </div>
      </div>

      {/* Body */}
      <article className="py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
          <div className="mx-auto w-full max-w-3xl lg:mx-0">
            <RichText text={article.content} />

            <div className="mt-10 flex flex-col gap-5 rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-forest-900/45">
                  Share this story
                </p>
                <p className="mt-1.5 text-xs leading-5 text-forest-900/50">
                  Help others in the school community find it.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid h-9 w-9 place-items-center rounded-full border border-forest-900/15 text-forest-700 transition hover:border-forest-800 hover:bg-forest-800 hover:text-cream"
                  aria-label="Share on WhatsApp"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid h-9 w-9 place-items-center rounded-full border border-forest-900/15 text-forest-700 transition hover:border-forest-800 hover:bg-forest-800 hover:text-cream"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={`https://x.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid h-9 w-9 place-items-center rounded-full border border-forest-900/15 text-forest-700 transition hover:border-forest-800 hover:bg-forest-800 hover:text-cream"
                  aria-label="Share on X"
                >
                  <Twitter className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-forest-900/15 px-3 text-xs font-semibold text-forest-700 transition hover:border-forest-800 hover:bg-forest-800 hover:text-cream"
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-6">
              <Link
                to="/news"
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest-700 transition hover:gap-3 hover:text-forest-950"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                All news
              </Link>
              <Link to="/contact" className="btn-outline btn-sm">
                Contact the school
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-forest-900/45">
                In this article
              </p>
              <dl className="mt-4 space-y-3 text-xs">
                {article.category ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-forest-900/45">Category</dt>
                    <dd className="text-right font-medium text-forest-950">{article.category.name}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-forest-900/45">Published</dt>
                  <dd className="text-right font-medium text-forest-950">{formatDate(publishedAt)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-forest-900/45">Reading time</dt>
                  <dd className="text-right font-medium text-forest-950">{minutes} min</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-forest-900/45">Author</dt>
                  <dd className="text-right font-medium text-forest-950">{article.author || 'School Administration'}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 rounded-3xl border border-forest-900/10 bg-forest-950 p-5 text-cream">
              <Link2 className="h-5 w-5 text-gold-300" aria-hidden="true" />
              <p className="mt-3 font-display text-lg leading-snug text-cream">Stay up to date with the school.</p>
              <p className="mt-2 text-xs leading-6 text-cream/55">
                News and announcements are published here as the school office shares them.
              </p>
              <Link to="/contact" className="btn-gold btn-sm mt-4 w-full">
                Get in touch
              </Link>
            </div>
          </aside>
        </div>
      </article>

      {/* Related */}
      {related.length ? (
        <section className="bg-white py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="Keep reading"
              title="More from the school."
              action={
                <Link to="/news" className="btn-outline btn-sm">
                  All news
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <NewsCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
