import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Facebook, Instagram, Linkedin, Mail, MapPin, Menu, Music2, Phone, Twitter, X, Youtube } from 'lucide-react';
import Logo from '../common/Logo';
import { NAV_LINKS, SOCIAL_FIELDS } from '../../lib/constants';
import { useSettings } from '../../contexts/SettingsContext';
import { cn } from '../../lib/utils';

const SOCIAL_ICONS = { Facebook, Instagram, Twitter, Youtube, Music2, Linkedin };

export default function Navbar() {
  const { profile, contact, socials } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const activeSocials = SOCIAL_FIELDS.filter((item) => socials?.[item.key]);

  return (
    <header className="relative z-40">
      <div className="bg-forest-950 text-cream/75">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[0.66rem] font-medium uppercase tracking-[0.16em]">
          <p className="truncate">
            <span className="text-gold-300">{profile?.motto || 'In God We Trust'}</span>
            <span className="mx-2 text-cream/25">·</span>
            {profile?.location || 'Idudi'}, {profile?.district || 'Bugweri District'}
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            {contact?.phone_primary ? (
              <a href={`tel:${contact.phone_primary.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-cream">
                <Phone className="h-3 w-3" aria-hidden="true" />
                {contact.phone_primary}
              </a>
            ) : null}
            {contact?.email ? (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 hover:text-cream">
                <Mail className="h-3 w-3" aria-hidden="true" />
                {contact.email}
              </a>
            ) : null}
            {activeSocials.length ? (
              <span className="flex items-center gap-2.5">
                {activeSocials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon] || Facebook;
                  return (
                    <a
                      key={social.key}
                      href={socials[social.key]}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Tropical High School on ${social.label}`}
                      className="text-cream/55 transition hover:text-cream"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  );
                })}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className={cn(
          'border-b border-forest-900/10 bg-cream/95 backdrop-blur transition-shadow duration-300',
          scrolled && 'shadow-[0_10px_40px_-28px_rgba(12,42,28,0.6)]',
        )}
      >
        <div className="container-page flex h-[4.75rem] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full px-3 py-2 text-[0.8rem] font-medium text-forest-900/70 transition hover:bg-forest-50 hover:text-forest-950 xl:px-3.5',
                    isActive && 'bg-forest-50 text-forest-950',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive ? (
                      <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gold-500" aria-hidden="true" />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/admissions" className="btn-primary btn-sm hidden sm:inline-flex">
              Enquire
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full border border-forest-900/15 text-forest-900 transition hover:bg-forest-50 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-50 flex flex-col bg-forest-950 text-cream lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
            <div className="container-page relative flex h-[4.75rem] shrink-0 items-center justify-between">
              <Logo light />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-full border border-cream/20 text-cream transition hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="container-page relative flex-1 overflow-y-auto pb-10 pt-4">
              <nav aria-label="Mobile navigation" className="grid gap-1">
                {NAV_LINKS.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * index, duration: 0.35 }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between border-b border-cream/10 py-4 font-display text-2xl transition',
                          isActive ? 'text-gold-300' : 'text-cream hover:text-gold-200',
                        )
                      }
                    >
                      {link.label}
                      <ArrowRight className="h-4 w-4 opacity-40" aria-hidden="true" />
                    </NavLink>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-8 grid gap-4 rounded-3xl border border-cream/10 bg-white/5 p-5 text-sm text-cream/70">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  {contact?.address_detail || 'Idudi, Bugweri District, Eastern Uganda'}
                </p>
                {contact?.phone_primary ? (
                  <a href={`tel:${contact.phone_primary.replace(/\s+/g, '')}`} className="flex items-center gap-3 hover:text-cream">
                    <Phone className="h-4 w-4 text-gold-300" aria-hidden="true" />
                    {contact.phone_primary}
                  </a>
                ) : null}
                {contact?.email ? (
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-cream">
                    <Mail className="h-4 w-4 text-gold-300" aria-hidden="true" />
                    {contact.email}
                  </a>
                ) : null}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Link to="/admissions" className="btn-gold w-full">
                  Start an admission enquiry
                </Link>
                <Link to="/contact" className="btn-ghost-light w-full">
                  Contact the school
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
