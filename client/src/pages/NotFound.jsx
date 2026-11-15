import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import Seo from '../components/common/Seo';
import Reveal from '../components/common/Reveal';

const LINKS = [
  { label: 'About the school', to: '/about', note: 'Our story, values and leadership' },
  { label: 'Academics', to: '/academics', note: 'O-Level, A-Level and vocational pathways' },
  { label: 'Admissions', to: '/admissions', note: 'Requirements and the admission enquiry form' },
  { label: 'Gallery', to: '/gallery', note: 'Photographs from the school community' },
  { label: 'News & events', to: '/news', note: 'Announcements and key school dates' },
  { label: 'Contact us', to: '/contact', note: 'Send a message to the school office' },
];

export default function NotFound() {
  return (
    <>
      <Seo
        title="Page Not Found"
        description="The page you are looking for could not be found on the Tropical High School website. Use the links below to continue browsing."
        noIndex
      />

      <section className="relative isolate overflow-hidden bg-forest-950 py-20 text-cream sm:py-28">
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-forest-700/35 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-page relative">
          <Reveal className="max-w-3xl">
            <p className="eyebrow eyebrow-light">404 — Page not found</p>
            <p className="mt-8 font-display text-[6rem] leading-none text-gold-300/80 sm:text-[9rem]">404</p>
            <h1 className="mt-2 text-4xl leading-[1.05] text-cream sm:text-5xl lg:text-[3.6rem]">
              This page has wandered off the school compound.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-cream/65">
              The address you followed may be out of date, or the page may have moved. Use the links below to get back to the
              parts of the website you were looking for.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/" className="btn-gold">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to the homepage
              </Link>
              <Link to="/contact" className="btn-ghost-light">
                Contact the school
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-700">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-2xl">Where would you like to go?</h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LINKS.map((link, index) => (
              <Reveal key={link.to} delay={index * 0.04}>
                <Link
                  to={link.to}
                  className="group flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-6 shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:border-forest-700/25 hover:shadow-lift"
                >
                  <h3 className="text-xl leading-snug transition group-hover:text-forest-700">{link.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-forest-900/55">{link.note}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 transition group-hover:gap-2.5 hover:text-forest-950">
                    Open page
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
