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

function parsePhones(contact) {
  const raw = [contact?.phone_primary, contact?.phone_secondary]
    .filter(Boolean)
    .join('/')
    .split(/[/,·|\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const seen = new Set();
  const unique = raw.filter((phone) => {
    const normalized = phone.replace(/\s+/g, '');
    if (seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
  return unique.length ? unique : ['0782 279 595', '0700 182 868', '0752 755 855'];
}

export default function Footer() {
  const { profile, contact, socials, footer, setting } = useSettings();
  const identity = setting('site_identity', {});
  const description = (
    footer?.about ||
    'Tropical High School is a mixed day and boarding secondary school in Idudi, Bugweri District, Eastern Uganda. Founded in 2016, the school offers O-Level, A-Level and Uganda Vocational and Technical Assessment Board (UVTAB) vocational programmes.'
  ).replace(
    /\bUVTAB vocational programmes\b/g,
    'Uganda Vocational and Technical Assessment Board (UVTAB) vocational programmes',
  );

  const phones = parsePhones(contact);
  const email = contact?.email || 'tropicalschools21@gmail.com';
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
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.15fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm text-sm leading-7 text-cream/55">{description}</p>
            <p className="mt-6 font-display text-xl italic text-gold-200/90">“{profile?.motto || 'In God We Trust'}”</p>
            {activeSocials.length ? (
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {activeSocials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon] || Facebook;
                  return (
                    <a
                      key={social.key}
                      href={socials[social.key]}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Tropical High School on ${social.label}`}
                      className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-3.5 py-2 text-xs font-medium text-cream/75 transition hover:border-gold-300/60 hover:bg-white/5 hover:text-gold-200"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{social.label}</span>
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
            <ul className="mt-5 space-y-3.5 text-sm text-cream/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                <span>{contact?.address_detail || `${profile?.location || 'Idudi'}, ${profile?.district || 'Bugweri District'}, ${profile?.region || 'Eastern Uganda'}`}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="transition hover:text-cream"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </li>
              <li>
                <a href={`mailto:${email}`} className="flex items-center gap-3 break-all transition hover:text-cream">
                  <Mail className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  {email}
                </a>
              </li>
              {profile?.unebCentre ? (
                <li className="pt-1 text-[0.7rem] uppercase tracking-[0.14em] text-cream/40">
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
