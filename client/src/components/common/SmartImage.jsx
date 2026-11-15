import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SmartImage({
  src,
  alt = '',
  className,
  imgClassName,
  priority = false,
  sizes,
  fallbackLabel = 'Tropical High School',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'relative grid place-items-center overflow-hidden bg-gradient-to-br from-forest-100 via-parchment to-forest-50 text-forest-800',
          className,
        )}
        role="img"
        aria-label={alt || fallbackLabel}
      >
        <span className="pattern-grain absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <span className="relative flex flex-col items-center gap-2 px-6 text-center">
          <ImageOff className="h-6 w-6 opacity-50" aria-hidden="true" />
          <span className="font-display text-lg">{fallbackLabel}</span>
        </span>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden bg-forest-100', className)}>
      <img
        src={src}
        alt={alt}
        className={cn('h-full w-full object-cover', imgClassName)}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        sizes={sizes}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
