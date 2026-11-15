import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { formatDate, cn } from '../../lib/utils';

export default function NewsCard({ article, className, compact = false }) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift',
        className,
      )}
    >
      <Link to={`/news/${article.slug}`} className="relative block overflow-hidden">
        <SmartImage
          src={article.coverImageUrl}
          alt={article.coverImageAlt || article.title}
          className={cn('w-full', compact ? 'aspect-[16/9]' : 'aspect-[4/3]')}
          imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
        />
        {article.category ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-forest-800 shadow-sm backdrop-blur">
            {article.category.name}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-forest-900/45">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <time dateTime={article.publishedAt || article.createdAt}>
            {formatDate(article.publishedAt || article.createdAt)}
          </time>
        </div>
        <h3 className="mt-3 text-xl leading-snug sm:text-[1.35rem]">
          <Link to={`/news/${article.slug}`} className="transition hover:text-forest-700">
            {article.title}
          </Link>
        </h3>
        {article.excerpt ? <p className="mt-3 line-clamp-3 text-sm leading-7 text-forest-900/60">{article.excerpt}</p> : null}
        <div className="mt-auto pt-5">
          <Link
            to={`/news/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 transition group-hover:gap-2.5 hover:text-forest-900"
          >
            Read the story
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
