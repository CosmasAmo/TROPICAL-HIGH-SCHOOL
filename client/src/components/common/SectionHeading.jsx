import { cn } from '../../lib/utils';
import Reveal from './Reveal';

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'left',
  light = false,
  action = null,
  className,
  titleClassName,
}) {
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-6',
        align === 'center' && 'items-center text-center',
        action && 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow ? <p className={cn('eyebrow', light && 'eyebrow-light')}>{eyebrow}</p> : null}
        {title ? (
          <h2
            className={cn(
              'mt-4 text-3xl leading-[1.1] sm:text-4xl lg:text-[2.85rem]',
              light ? 'text-cream' : 'text-forest-950',
              titleClassName,
            )}
          >
            {title}
          </h2>
        ) : null}
        {intro ? (
          <p className={cn('mt-5 max-w-2xl text-[1.02rem] leading-8', light ? 'text-cream/65' : 'text-forest-900/65')}>
            {intro}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}
