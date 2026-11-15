import { useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import SmartImage from '../common/SmartImage';

export default function GalleryLightbox({ images, index, onClose, onNavigate }) {
  const image = index >= 0 ? images[index] : null;

  const next = useCallback(() => {
    if (!images.length) return;
    onNavigate((index + 1) % images.length);
  }, [images.length, index, onNavigate]);

  const previous = useCallback(() => {
    if (!images.length) return;
    onNavigate((index - 1 + images.length) % images.length);
  }, [images.length, index, onNavigate]);

  useEffect(() => {
    if (index < 0) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [index, next, previous, onClose]);

  return (
    <AnimatePresence>
      {image ? (
        <motion.div
          className="fixed inset-0 z-[70] flex flex-col bg-forest-950/96 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Gallery image ${index + 1} of ${images.length}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 text-cream sm:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-cream/55">
              {index + 1} / {images.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-cream transition hover:bg-white/10"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-2 sm:px-16">
            <button
              type="button"
              onClick={previous}
              className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full border border-cream/20 bg-forest-950/40 text-cream transition hover:bg-white/10 sm:left-5"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <motion.div
              key={image.id}
              className="flex max-h-full max-w-6xl flex-col items-center"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <SmartImage
                src={image.url}
                alt={image.altText || image.title}
                className="max-h-[72vh] rounded-2xl bg-transparent"
                imgClassName="max-h-[72vh] w-auto object-contain"
                priority
              />
              <div className="mt-4 max-w-2xl text-center">
                <h2 className="font-display text-xl text-cream">{image.title}</h2>
                {image.caption ? <p className="mt-1 text-sm leading-6 text-cream/55">{image.caption}</p> : null}
              </div>
            </motion.div>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full border border-cream/20 bg-forest-950/40 text-cream transition hover:bg-white/10 sm:right-5"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-5 py-5 sm:justify-center sm:px-8">
            {images.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(itemIndex)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  itemIndex === index ? 'border-gold-400 opacity-100' : 'border-transparent opacity-45 hover:opacity-80'
                }`}
                aria-label={`View ${item.title}`}
                aria-current={itemIndex === index}
              >
                <SmartImage src={item.url} alt="" className="h-full w-full" />
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
