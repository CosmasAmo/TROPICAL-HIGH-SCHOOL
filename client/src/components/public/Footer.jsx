import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Music2,
  Phone,
  Twitter,
  Youtube,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useSettings } from '../../contexts/SettingsContext';
import { SOCIAL_FIELDS } from '../../lib/constants';

const SOCIAL_ICONS = { Facebook, Instagram, Twitter, Youtube, Music2, Linkedin };

const EXPLORE = [
  { label: 'About the school', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'School life', to: '/school-life' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Gallery', to: '/gallery' },
];

const QUICK = [
  { label: 'Admissions', to: '/admissions' },
  { label: 'News', to: '/news' },
  { label: 'Events', to: '/events' },
  { label: 'Contact', to: '/contact' },
  { label: 'Sitemap', to: '/sitemap.xml', external: true },
];

export default function Footer() {
  const { profile, contact, socials, footer, setting } = useSettings();
  const identity = setting('site_identity', {});
  const description =
    footer?.about ||
    'Tropical High School is a mixed day and boarding secondary school in Idudi, Bugweri District, Eastern Uganda. Founded in 2016, the school offers O-Level, A-Level and UVTAB vocational programmes.';
  const activeSocials = SOCIAL_FIELDS.filter((item) => socials?.[item.key]);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-forest-950 text-cream">
      <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 top-0 h-[30rem] w-[30rem] rounded-full bg-forest-700/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm text-sm leading-7 text-cream/55">{description}</p>
            <p className="mt-6 font-display text-xl italic text-gold-200/90">“{profile?.motto || 'In God We Trust'}”</p>
            {activeSocials.length ? (
              <div className="mt-7 flex flex-wrap gap-2.5">
                {activeSocials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon] || Facebook;
                  return (
                    <a
                      key={social.key}
                      href={socials[social.key]}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Tropical High School on ${social.label}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/65 transition hover:border-gold-300/60 hover:bg-white/5 hover:text-gold-200"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cream/45">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="group inline-flex items-center gap-1.5 text-cream/65 transition hover:text-cream">
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-60" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cream/45">Quick links</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {QUICK.map((item) => (
                <li key={item.to}>
                  {item.external ? (
                    <a href={item.to} className="text-cream/65 transition hover:text-cream">
                      {item.label}
                    </a>
                  ) : (
                    <Link to={item.to} className="text-cream/65 transition hover:text-cream">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cream/45">Visit or write</h3>
            <ul className="mt-5 space-y-4 text-sm text-cream/65">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                <span>{contact?.address_detail || `${profile?.location}, ${profile?.district}, ${profile?.region}`}</span>
              </li>
              {contact?.phone_primary ? (
                <li>
                  <a href={`tel:${contact.phone_primary.replace(/\s+/g, '')}`} className="flex items-center gap-3 hover:text-cream">
                    <Phone className="h-4 w-4 text-gold-300" aria-hidden="true" />
                    {contact.phone_primary}
                  </a>
                </li>
              ) : null}
              {contact?.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-all hover:text-cream">
                    <Mail className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {!contact?.phone_primary && !contact?.email ? (
                <li className="rounded-2xl border border-cream/10 bg-white/5 p-4 text-xs leading-6 text-cream/55">
                  Official telephone and email contacts are being prepared for publication. Please use the enquiry form and
                  the school office will respond.
                </li>
              ) : null}
              {profile?.unebCentre ? (
                <li className="pt-1 text-[0.7rem] uppercase tracking-[0.14em] text-cream/35">
                  UNEB Centre No. {profile.unebCentre}
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream/10 pt-7 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {footer?.copyright || `${identity?.school_name || 'Tropical High School'}. All rights reserved.`}
          </p>
          <p>{footer?.notice || 'Photographs on this website were supplied by Tropical High School.'}</p>
        </div>
      </div>
    </footer>
  );
}
