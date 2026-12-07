import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import SectionHeading from '../components/common/SectionHeading';
import ContactForm from '../components/public/ContactForm';
import { useSettings } from '../contexts/SettingsContext';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

function parsePhones(contact) {
  const raw = [contact?.phone_primary, contact?.phone_secondary]
    .filter(Boolean)
    .join('/')
    .split(/[/,·|\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const seen = new Set();
  return raw.filter((phone) => {
    const normalized = phone.replace(/\s+/g, '');
    if (seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}

export default function Contact() {
  const { settings, profile, contact, socials } = useSettings();
  const page = withDefaults('contact_page', settings?.contact_page);

  const locationLine =
    contact?.address_detail ||
    [profile.location || 'Idudi', profile.district || 'Bugweri District', profile.region || 'Eastern Uganda']
      .filter(Boolean)
      .join(', ');
  const mapsQuery = contact?.maps_query || `Tropical High School, ${profile.location || 'Idudi'}, ${profile.district || 'Bugweri District'}, Uganda`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
  const phones = parsePhones(contact);
  const email = contact?.email || 'tropicalschools21@gmail.com';
  const officeHours = contact?.office_hours || 'Monday – Friday, 8:00 AM – 5:00 PM · Saturday, 8:00 AM – 1:00 PM';
  const tiktokUrl = socials?.tiktok_url || 'https://www.tiktok.com/@tropicalhighschoolidudi';
  const youtubeUrl = socials?.youtube_url || 'https://www.youtube.com/@tropicalhighschoolidudi';

  return (
    <>
      <Seo
        title="Contact the School"
        description="Contact Tropical High School, Idudi, Bugweri District, Eastern Uganda. Call 0782 279 595, 0700 182 868 or 0752 755 855, or email tropicalschools21@gmail.com for admissions, academics, boarding or campus visits."
        path="/contact"
        image={SITE_IMAGES.campusWalkway}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Contact us'}
        title={page.heading || 'We would be glad to hear from you.'}
        intro={
          page.intro ||
          'Reach the school office by telephone, email, social media, or by using the enquiry form below. Whether you are a parent, prospective student, alumnus or partner, we welcome the conversation.'
        }
        imageUrl={page.hero_image || '/uploads/school/campus-5.webp'}
        imageAlt="The school environment at Tropical High School, Idudi"
        breadcrumbs={[{ label: 'Contact' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#contact-form" className="btn-gold">
            Send an enquiry
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href={`tel:${(phones[0] || '0782279595').replace(/\s+/g, '')}`} className="btn-ghost-light">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {phones[0] || '0782 279 595'}
          </a>
        </div>
      </PageHero>

      {/* Contact channels */}
      <section className="relative py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Visit */}
            <Reveal delay={0}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">Visit the school</h2>
                <p className="mt-2 break-words text-sm leading-6 text-forest-900/75">{locationLine}</p>
                {contact?.po_box ? <p className="mt-2 text-xs leading-6 text-forest-900/50">P.O. Box {contact.po_box}</p> : null}
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-forest-700 transition hover:gap-2.5 hover:text-forest-950"
                >
                  Open a map search
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            </Reveal>

            {/* Call */}
            <Reveal delay={0.05}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">Official telephone lines</h2>
                <ul className="mt-2 space-y-1.5 text-sm leading-6 text-forest-900/80">
                  {phones.map((phone) => (
                    <li key={phone}>
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="font-medium transition hover:text-forest-700 hover:underline"
                      >
                        {phone}
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={`tel:${(phones[0] || '0782279595').replace(/\s+/g, '')}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-forest-700 transition hover:gap-2.5 hover:text-forest-950"
                >
                  Call the school office
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            </Reveal>

            {/* Email */}
            <Reveal delay={0.1}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">Email the school</h2>
                <p className="mt-2 break-all text-sm font-medium leading-6 text-forest-900/80">
                  <a href={`mailto:${email}`} className="transition hover:text-forest-700 hover:underline">
                    {email}
                  </a>
                </p>
                {contact?.admissions_email ? (
                  <p className="mt-2 break-all text-xs leading-6 text-forest-900/55">Admissions: {contact.admissions_email}</p>
                ) : null}
                <a
                  href={`mailto:${email}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-forest-700 transition hover:gap-2.5 hover:text-forest-950"
                >
                  Send an email
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            </Reveal>

            {/* Office hours & Socials */}
            <Reveal delay={0.15}>
              <article className="flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">Office hours &amp; social media</h2>
                <p className="mt-2 text-sm leading-6 text-forest-900/75">{officeHours}</p>
                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-forest-50/70 px-3 py-1.5 text-xs font-medium text-forest-900 transition hover:border-forest-700/30 hover:bg-forest-100"
                  >
                    <Music2 className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                    TikTok
                  </a>
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-forest-50/70 px-3 py-1.5 text-xs font-medium text-forest-900 transition hover:border-forest-700/30 hover:bg-forest-100"
                  >
                    <Youtube className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                    YouTube
                  </a>
                </div>
              </article>
            </Reveal>
          </div>

          {/* Official social channels banner */}
          <Reveal className="mt-6">
            <div className="flex flex-col gap-4 rounded-3xl border border-forest-900/10 bg-cream/70 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-forest-950">Follow Tropical High School online</p>
                  <p className="mt-0.5 text-xs leading-6 text-forest-900/65">
                    Stay connected with campus life, academic celebrations, sports and events on our official channels.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-950 transition hover:border-forest-700 hover:bg-forest-50"
                >
                  <Music2 className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  TikTok: @tropicalhighschoolidudi
                  <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
                </a>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-950 transition hover:border-forest-700 hover:bg-forest-50"
                >
                  <Youtube className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  YouTube: @tropicalhighschoolidudi
                  <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>

          {contact?.contact_note && !/being prepared for publication/i.test(contact.contact_note) ? (
            <Reveal className="mt-4">
              <div className="flex items-start gap-3 rounded-3xl border border-gold-400/30 bg-gold-50/50 px-5 py-4 text-sm leading-7 text-forest-900/70">
                <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                <p>{contact.contact_note}</p>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* Form and visit */}
      <section id="contact-form" className="scroll-mt-24 bg-white py-16 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Enquiries"
            title={page.form_heading || 'Send an enquiry'}
            intro="Complete the form below and the school office will be in touch. If your enquiry is about a specific learner, please include the class they are applying for or attending."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <Reveal>
              <ContactForm />
            </Reveal>

            <Reveal delay={0.08} className="space-y-4">
              <div className="rounded-4xl border border-forest-900/10 bg-cream/60 p-6 sm:p-7">
                <p className="eyebrow">{page.visit_heading || 'Visit the school'}</p>
                <h2 className="mt-4 text-2xl">Find us in Idudi.</h2>
                <p className="mt-3 text-sm leading-7 text-forest-900/60">
                  {page.visiting_note ||
                    'The school is located in Idudi, Bugweri District, Eastern Uganda. Feel free to call or write to the school office ahead of your visit so that the right member of staff is available to meet you.'}
                </p>
                <dl className="mt-5 space-y-3.5 border-t border-forest-900/10 pt-5 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Address</dt>
                      <dd className="mt-1 leading-6 text-forest-900/75">{locationLine}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Telephone</dt>
                      <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1 leading-6 text-forest-900/75">
                        {phones.map((phone) => (
                          <a
                            key={phone}
                            href={`tel:${phone.replace(/\s+/g, '')}`}
                            className="font-medium hover:text-forest-950 hover:underline"
                          >
                            {phone}
                          </a>
                        ))}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Email</dt>
                      <dd className="mt-1 break-all leading-6 text-forest-900/75">
                        <a href={`mailto:${email}`} className="font-medium hover:text-forest-950 hover:underline">
                          {email}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Before you travel</dt>
                      <dd className="mt-1 leading-6 text-forest-900/75">
                        Call our office lines or send an enquiry so we can welcome you promptly.
                      </dd>
                    </div>
                  </div>
                </dl>
                <a href={mapsHref} target="_blank" rel="noreferrer noopener" className="btn-outline btn-sm mt-5">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Open a map search
                </a>
              </div>

              <div className="rounded-4xl border border-forest-900/10 bg-forest-950 p-6 text-cream sm:p-7">
                <h2 className="text-2xl text-cream">Applying to the school?</h2>
                <p className="mt-3 text-sm leading-7 text-cream/60">
                  Admission enquiries have their own form, which lets you tell the school the class, section and learner
                  details in one step.
                </p>
                <Link to="/admissions" className="btn-gold btn-sm mt-5">
                  Go to admissions
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="rounded-4xl border border-forest-900/10 bg-cream/60 px-6 py-8 sm:px-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="eyebrow">School office</p>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-forest-900/65">
                  The school office is the first point of contact for admissions, academic records, boarding and general
                  enquiries. Reach us on {phones.join(' · ')} or write to {email}.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link to="/admissions" className="btn-primary btn-sm">
                  Admissions
                </Link>
                <Link to="/about" className="btn-outline btn-sm">
                  About the school
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
