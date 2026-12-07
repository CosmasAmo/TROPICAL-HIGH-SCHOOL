import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BookOpen,
  Hammer,
  Trophy,
  MapPin,
  Sparkles,
  School,
  HeartHandshake,
  FlaskConical,
  Monitor,
  Award,
} from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { DEFAULT_SLIDER_ITEMS } from '../../lib/pageDefaults';
import { cn } from '../../lib/utils';

const SLIDE_ICONS = {
  MapPin,
  BookOpen,
  GraduationCap,
  Hammer,
  Trophy,
  Sparkles,
  School,
  HeartHandshake,
  FlaskConical,
  Monitor,
  Award,
};

const AUTOPLAY_INTERVAL = 3500;

const textVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.25,
      ease: 'easeOut',
    },
  },
};

const LEGACY_HERO_VALUES = new Set([
  'Idudi, Bugweri District • Eastern Uganda',
  'A firm foundation for a purposeful future.',
  'Where dreams are made real.',
  'Tropical High School is a mixed day and boarding secondary school offering O-Level, A-Level and practical vocational programmes in the heart of Bugweri District, Eastern Uganda.',
  'Start an admission enquiry',
  '/uploads/school/hero.webp',
  'Tropical High School campus and school community in Idudi, Bugweri District',
]);

const pickLegacySafe = (value, fallback) => (value && !LEGACY_HERO_VALUES.has(value) ? value : fallback);

function resolveIcon(icon) {
  if (typeof icon === 'function') return icon;
  return SLIDE_ICONS[icon] || MapPin;
}

export default function HeroSlider({ heroSettings = {}, sliderSettings = {} }) {
  const customSlides = Array.isArray(sliderSettings?.slides) && sliderSettings.slides.length > 0
    ? sliderSettings.slides.filter((slide) => slide && (slide.headline || slide.imageUrl))
    : null;

  const slides = customSlides
    ? customSlides.map((slide, index) => {
        const fallback = DEFAULT_SLIDER_ITEMS[index] || DEFAULT_SLIDER_ITEMS[0];
        return {
          id: slide.id || `slide-${index + 1}`,
          pathwayLabel: slide.pathwayLabel || slide.eyebrow || `Slide ${index + 1}`,
          icon: resolveIcon(slide.icon || fallback.icon),
          eyebrow: slide.eyebrow || '',
          headline: slide.headline || fallback.headline,
          headlineAccent: slide.headlineAccent || '',
          intro: slide.intro || '',
          primaryLabel: slide.primaryLabel || 'Apply now',
          primaryLink: slide.primaryLink || '/admissions',
          secondaryLabel: slide.secondaryLabel || '',
          secondaryLink: slide.secondaryLink || '/about',
          imageUrl: slide.imageUrl || fallback.imageUrl,
          imageAlt: slide.imageAlt || slide.headline || fallback.imageAlt,
        };
      })
    : DEFAULT_SLIDER_ITEMS.map((slide, index) => {
        const base = { ...slide, icon: resolveIcon(slide.icon) };
        if (index === 0 && Object.keys(heroSettings).length > 0) {
          return {
            ...base,
            eyebrow: pickLegacySafe(heroSettings.eyebrow, base.eyebrow),
            headline: pickLegacySafe(heroSettings.headline, base.headline),
            headlineAccent: pickLegacySafe(heroSettings.headline_accent, ''),
            intro: pickLegacySafe(heroSettings.intro, base.intro),
            primaryLabel: pickLegacySafe(heroSettings.primary_label, base.primaryLabel),
            primaryLink: heroSettings.primary_link || base.primaryLink,
            secondaryLabel: pickLegacySafe(heroSettings.secondary_label, base.secondaryLabel),
            secondaryLink: heroSettings.secondary_link || base.secondaryLink,
            imageUrl: pickLegacySafe(heroSettings.image_url, base.imageUrl),
            imageAlt: pickLegacySafe(heroSettings.image_alt, base.imageAlt),
          };
        }
        return base;
      });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);

  const safeIndex = currentIndex >= slides.length ? 0 : currentIndex;
  const activeSlide = slides[safeIndex] || slides[0];
  const SlideIcon = activeSlide.icon || MapPin;

  useEffect(() => {
    if (currentIndex >= slides.length) setCurrentIndex(0);
  }, [currentIndex, slides.length]);

  const goToSlide = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide, slides.length]);

  useEffect(() => {
    slides.forEach((s) => {
      if (s.imageUrl) {
        const img = new window.Image();
        img.src = s.imageUrl;
      }
    });
  }, [slides]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const handleTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = () => {
    const deltaX = touchStartXRef.current - touchEndXRef.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX > 0) nextSlide();
      else prevSlide();
    }
  };

  return (
    <section
      className="group relative isolate overflow-hidden bg-forest-950 text-cream select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Tropical High School Academic Pathways Hero Slider"
    >
      {/* Background Image Carousel */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={`${activeSlide.id}-${activeSlide.imageUrl}`}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{
              opacity: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 3.2, ease: 'easeOut' },
            }}
            className="absolute inset-0 h-full w-full"
          >
            <SmartImage
              src={activeSlide.imageUrl}
              alt={activeSlide.imageAlt}
              priority={safeIndex === 0}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/75 via-forest-950/40 to-transparent sm:w-4/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/65 via-transparent to-forest-950/20" />
      </div>

      {/* Side Arrow Navigation */}
      {slides.length > 1 ? (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-cream/20 bg-forest-950/40 p-2 text-cream/90 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-gold-400 hover:bg-gold-500 hover:text-forest-950 focus-visible:ring-2 focus-visible:ring-gold-400 sm:left-6 sm:p-3"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-cream/20 bg-forest-950/40 p-2 text-cream/90 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-gold-400 hover:bg-gold-500 hover:text-forest-950 focus-visible:ring-2 focus-visible:ring-gold-400 sm:right-6 sm:p-3"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {/* Main Content Area */}
      <div className="container-page relative z-10 flex min-h-[27rem] flex-col justify-center py-12 sm:min-h-[30rem] sm:py-16 lg:min-h-[34rem] lg:py-20">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              variants={textVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {activeSlide.eyebrow ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-forest-950/70 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300 backdrop-blur-md shadow-sm">
                  <SlideIcon className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                  <span>{activeSlide.eyebrow}</span>
                </div>
              ) : null}

              <h1 className="mt-4 font-display text-[2.1rem] leading-[1.08] tracking-tight text-cream drop-shadow-md sm:text-4xl lg:text-[3.25rem]">
                {activeSlide.headline}
                {activeSlide.headlineAccent ? (
                  <span className="mt-1.5 block font-display italic text-gold-200 drop-shadow-sm">
                    {activeSlide.headlineAccent}
                  </span>
                ) : null}
              </h1>

              {activeSlide.intro ? (
                <p className="mt-3.5 max-w-2xl text-[0.95rem] leading-relaxed text-cream/90 drop-shadow-sm sm:text-base lg:text-[1.05rem]">
                  {activeSlide.intro}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {activeSlide.primaryLabel ? (
                  <Link
                    to={activeSlide.primaryLink || '/admissions'}
                    className="btn-gold group/btn shadow-soft text-xs sm:text-sm px-5 py-2.5 sm:px-6 sm:py-3"
                  >
                    <span>{activeSlide.primaryLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden="true" />
                  </Link>
                ) : null}
                {activeSlide.secondaryLabel ? (
                  <Link
                    to={activeSlide.secondaryLink || '/about'}
                    className="btn-ghost-light text-xs sm:text-sm px-5 py-2.5 sm:px-6 sm:py-3"
                  >
                    <span>{activeSlide.secondaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide Indicator Dots */}
      {slides.length > 1 ? (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 sm:bottom-5">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.pathwayLabel}`}
              className={cn(
                'h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                idx === safeIndex ? 'w-7 bg-gold-400 shadow-sm' : 'w-2 bg-cream/40 hover:bg-cream/70',
              )}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
