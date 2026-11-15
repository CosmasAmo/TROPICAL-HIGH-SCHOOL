import { Quote } from 'lucide-react';
import { cn, initials } from '../../lib/utils';

export default function TestimonialCard({ testimonial, className }) {
  return (
    <figure className={cn('relative flex h-full flex-col rounded-4xl border border-forest-900/10 bg-white p-7 shadow-soft sm:p-8', className)}>
      <Quote className="h-7 w-7 text-gold-400" aria-hidden="true" />
      <blockquote className="mt-5 flex-1 font-display text-xl leading-[1.55] text-forest-950/85">
        “{testimonial.content}”
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-3 border-t border-forest-900/10 pt-5">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-forest-800 text-xs font-semibold text-cream">
          {initials(testimonial.name)}
        </span>
        <span>
          <span className="block text-sm font-semibold text-forest-950">{testimonial.name}</span>
          {testimonial.relationship ? (
            <span className="mt-0.5 block text-xs text-forest-900/50">{testimonial.relationship}</span>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}
