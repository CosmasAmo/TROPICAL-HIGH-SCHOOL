import { cn } from '../../lib/utils';
import Breadcrumbs from './Breadcrumbs';
import Reveal from './Reveal';
import SmartImage from './SmartImage';

export default function PageHero({
  eyebrow,
  title,
  intro,
  imageUrl,
  imageAlt,
  breadcrumbs = [],
  children,
  className,
}) {
  return (
    <section className={cn('relative overflow-hidden bg-forest-950 text-cream', className)}>
      <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-forest-700/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 left-1/4 h-[28rem] w-[28rem] rounded-full bg-gold-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:py-24">
        <div>
          {breadcrumbs.length ? <Breadcrumbs items={breadcrumbs} light className="mb-8" /> : null}
          <Reveal>
            {eyebrow ? <p className="eyebrow eyebrow-light">{eyebrow}</p> : null}
            <h1 className="mt-5 max-w-3xl text-4xl leading-[1.03] text-cream sm:text-5xl lg:text-[3.65rem]">{title}</h1>
            {intro ? <p className="mt-6 max-w-2xl text-base leading-8 text-cream/65 sm:text-[1.05rem]">{intro}</p> : null}
            {children ? <div className="mt-9">{children}</div> : null}
          </Reveal>
        </div>

        {imageUrl ? (
          <Reveal delay={0.12} className="hidden lg:block">
            <div className="relative ml-auto w-full max-w-md">
              <div className="absolute -left-4 -top-4 h-full w-full rounded-[10rem_2rem_10rem_2rem] border border-gold-400/40" aria-hidden="true" />
              <SmartImage
                src={imageUrl}
                alt={imageAlt || ''}
                priority
                className="aspect-[4/5] rounded-[10rem_2rem_10rem_2rem] shadow-lift"
              />
              <span className="absolute -bottom-4 -left-4 grid h-20 w-20 place-items-center rounded-full border border-gold-400/40 bg-forest-900/90 font-display text-xl text-cream backdrop-blur">
                THS
                <span className="absolute bottom-4 right-4 h-1.5 w-1.5 rounded-full bg-gold-400" />
              </span>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
