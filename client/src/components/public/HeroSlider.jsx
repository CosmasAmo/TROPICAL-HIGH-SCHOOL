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
  ShieldCheck,
} from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { cn } from '../../lib/utils';

export const DEFAULT_ACADEMIC_SLIDES = [
  {
    id: 'foundation',
    pathwayKey: 'foundation',
    pathwayLabel: 'School Ethos',
    tag: 'Foundation & Ethos',
    icon: GraduationCap,
    eyebrow: 'Idudi, Bugweri District • Eastern Uganda',
    headline: 'A firm foundation for a purposeful future.',
    headlineAccent: 'Where dreams are made real.',
    intro:
      'Tropical High School is a mixed day and boarding secondary school offering O-Level, A-Level and practical vocational programmes in the heart of Bugweri District, Eastern Uganda.',
    primaryLabel: 'Start an admission enquiry',
    primaryLink: '/admissions',
    secondaryLabel: 'Discover our school',
    secondaryLink: '/about',
    trustLine: 'Licensed and registered under the Ministry of Education and Sports • UNEB Centre No. U3834',
    imageUrl: '/uploads/school/hero.webp',
    imageAlt: 'Tropical High School campus and school community in Idudi, Bugweri District',
  },
  {
    id: 'olevel',
    pathwayKey: 'olevel',
    pathwayLabel: 'O-Level (S1–S4)',
    tag: 'Lower Secondary',
    icon: BookOpen,
    eyebrow: 'Academic Pathway • Senior 1 to Senior 4',
    headline: 'Nurturing bright minds through broad-based O-Level education.',
    headlineAccent: 'Excellence in science, humanities & character.',
    intro:
      'Delivering Uganda’s lower secondary curriculum with student-centred science practicals, continuous assessment, dedicated mentorship, and strong moral grounding.',
    primaryLabel: 'Explore O-Level academics',
    primaryLink: '/academics',
    secondaryLabel: 'Admission requirements',
    secondaryLink: '/admissions',
    trustLine: 'Mixed Day & Boarding • UNEB Examination Centre U3834 • Dedicated Teaching Staff',
    imageUrl: '/uploads/school/campus-1.webp',
    imageAlt: 'Tropical High School O-Level students engaged in classroom study',
  },
  {
    id: 'alevel',
    pathwayKey: 'alevel',
    pathwayLabel: 'A-Level (S5–S6)',
    tag: 'Advanced Secondary',
    icon: GraduationCap,
    eyebrow: 'Academic Pathway • Senior 5 to Senior 6',
    headline: 'Advanced secondary education that prepares leaders for university.',
    headlineAccent: 'Rigorous science & humanities subject combinations.',
    intro:
      'Structured A-Level learning designed to build critical thinking, university readiness, career independence, and leadership in a disciplined environment.',
    primaryLabel: 'View A-Level combinations',
    primaryLink: '/academics',
    secondaryLabel: 'Apply for S5 intake',
    secondaryLink: '/admissions',
    trustLine: 'Equipped Science Laboratories • ICT Suites • Dedicated Study Library',
    imageUrl: '/uploads/school/campus-5.webp',
    imageAlt: 'Tropical High School Advanced Level students in focused study',
  },
  {
    id: 'vocational',
    pathwayKey: 'vocational',
    pathwayLabel: 'UVTAB Vocational',
    tag: 'Practical Skills',
    icon: Hammer,
    eyebrow: 'Hands-on Skills • UVTAB Certified',
    headline: 'Equipping learners with practical, career-ready vocational skills.',
    headlineAccent: 'Empowering self-reliant, job-ready youth.',
    intro:
      'Certified hands-on training in Fashion & Design, Computer Applications, Electrical Installation, and Carpentry & Joinery alongside secondary education.',
    primaryLabel: 'Explore vocational programmes',
    primaryLink: '/academics',
    secondaryLabel: 'Enquire about skills intake',
    secondaryLink: '/contact',
    trustLine: 'UVTAB Vocational Examination Centre • Real-World Practical Workshops',
    imageUrl: '/uploads/school/campus-6.webp',
    imageAlt: 'Students receiving practical vocational training at Tropical High School workshops',
  },
  {
    id: 'talent',
    pathwayKey: 'talent',
    pathwayLabel: 'Talent & Sports',
    tag: 'Co-Curricular',
    icon: Trophy,
    eyebrow: 'Holistic Education • Sports & Creative Arts',
    headline: 'Fostering all-round champions in sports, music, debate & leadership.',
    headlineAccent: 'Unlocking creative potential beyond the classroom.',
    intro:
      'Vibrant student life featuring competitive sports, inter-house Music Dance & Drama (MDD), debate championships, scouting, and faith-based student fellowships.',
    primaryLabel: 'Discover student life',
    primaryLink: '/facilities',
    secondaryLabel: 'View school gallery',
    secondaryLink: '/gallery',
    trustLine: 'Active Inter-House MDD • Football & Athletics • Debate & Public Speaking Club',
    imageUrl: '/uploads/school/campus-4.webp',
    imageAlt: 'Tropical High School student talent, sports, and co-curricular activities',
  },
];

const AUTOPLAY_INTERVAL = 3000; // 3 seconds per slide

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

export default function HeroSlider({ heroSettings = {} }) {
  // Merge custom CMS settings into first slide if available
  const slides = DEFAULT_ACADEMIC_SLIDES.map((slide, index) => {
    if (index === 0 && Object.keys(heroSettings).length > 0) {
      return {
        ...slide,
        eyebrow: heroSettings.eyebrow || slide.eyebrow,
        headline: heroSettings.headline || slide.headline,
        headlineAccent:
          heroSettings.headline_accent !== undefined
            ? heroSettings.headline_accent
            : slide.headlineAccent,
        intro: heroSettings.intro || slide.intro,
        primaryLabel: heroSettings.primary_label || slide.primaryLabel,
        primaryLink: heroSettings.primary_link || slide.primaryLink,
        secondaryLabel: heroSettings.secondary_label || slide.secondaryLabel,
        secondaryLink: heroSettings.secondary_link || slide.secondaryLink,
        trustLine: heroSettings.trust_line || slide.trustLine,
        imageUrl: heroSettings.image_url || slide.imageUrl,
        imageAlt: heroSettings.image_alt || slide.imageAlt,
      };
    }
    return slide;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = next, -1 = prev
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);

  const activeSlide = slides[currentIndex] || slides[0];

  const goToSlide = useCallback((index, newDirection = 1) => {
    setDirection(newDirection);
    setCurrentIndex(index);
  }, []);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Clean 3-second autoplay interval
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  // Preload all pathway images for instantaneous transitions
  useEffect(() => {
    slides.forEach((s) => {
      if (s.imageUrl) {
        const img = new window.Image();
        img.src = s.imageUrl;
      }
    });
  }, [slides]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Touch gesture handling
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const deltaX = touchStartXRef.current - touchEndXRef.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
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
      {/* Moving Background Image Carousel - High Visibility & Natural Aspect Ratio */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={activeSlide.id}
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
              priority={currentIndex === 0}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Soft, transparent gradient overlays so images remain clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/75 via-forest-950/40 to-transparent sm:w-4/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/65 via-transparent to-forest-950/20" />
      </div>

      {/* Side Arrow Navigation Buttons (Sleek circular controls) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous pathway slide"
        className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-cream/20 bg-forest-950/40 p-2 text-cream/90 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-gold-400 hover:bg-gold-500 hover:text-forest-950 focus-visible:ring-2 focus-visible:ring-gold-400 sm:left-6 sm:p-3"
      >
        <ChevronLeft className="h-5 w-5 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next pathway slide"
        className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-cream/20 bg-forest-950/40 p-2 text-cream/90 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-gold-400 hover:bg-gold-500 hover:text-forest-950 focus-visible:ring-2 focus-visible:ring-gold-400 sm:right-6 sm:p-3"
      >
        <ChevronRight className="h-5 w-5 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      {/* Main Content Area - Shorter, Clean & Uncongested Height */}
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
              {/* Pathway Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-forest-950/70 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300 backdrop-blur-md shadow-sm">
                <activeSlide.icon className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                <span>{activeSlide.eyebrow}</span>
              </div>

              {/* Dynamic Slide Headline */}
              <h1 className="mt-4 font-display text-[2.1rem] leading-[1.08] tracking-tight text-cream drop-shadow-md sm:text-4xl lg:text-[3.25rem]">
                {activeSlide.headline}
                {activeSlide.headlineAccent ? (
                  <span className="mt-1.5 block font-display italic text-gold-200 drop-shadow-sm">
                    {activeSlide.headlineAccent}
                  </span>
                ) : null}
              </h1>

              {/* Dynamic Slide Intro */}
              <p className="mt-3.5 max-w-2xl text-[0.95rem] leading-relaxed text-cream/90 drop-shadow-sm sm:text-base lg:text-[1.05rem]">
                {activeSlide.intro}
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to={activeSlide.primaryLink} className="btn-gold group/btn shadow-soft text-xs sm:text-sm px-5 py-2.5 sm:px-6 sm:py-3">
                  <span>{activeSlide.primaryLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden="true" />
                </Link>
                <Link to={activeSlide.secondaryLink} className="btn-ghost-light text-xs sm:text-sm px-5 py-2.5 sm:px-6 sm:py-3">
                  <span>{activeSlide.secondaryLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Trust Badge */}
              <div className="mt-5 flex max-w-2xl items-center gap-2 text-[0.72rem] leading-5 text-cream/80 drop-shadow-sm sm:text-xs">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                <span>{activeSlide.trustLine}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Minimal Clean Slide Indicator Dots */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 sm:bottom-5">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => goToSlide(idx, idx > currentIndex ? 1 : -1)}
            aria-label={`Go to slide ${idx + 1}: ${slide.pathwayLabel}`}
            className={cn(
              'h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              idx === currentIndex
                ? 'w-7 bg-gold-400 shadow-sm'
                : 'w-2 bg-cream/40 hover:bg-cream/70'
            )}
          />
        ))}
      </div>
    </section>
  );
}
