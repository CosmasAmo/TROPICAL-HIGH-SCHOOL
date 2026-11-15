import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import SectionHeading from '../components/common/SectionHeading';
import ContactForm from '../components/public/ContactForm';
import { useSettings } from '../contexts/SettingsContext';

export default function Contact() {
  const { settings, profile, contact } = useSettings();
  const page = settings?.contact_page || {};

  const locationLine =
    contact?.address_detail ||
    [profile.location || 'Idudi', profile.district || 'Bugweri District', profile.region || 'Eastern Uganda']
      .filter(Boolean)
      .join(', ');
  const mapsQuery = contact?.maps_query || `${profile.location || 'Idudi'}, ${profile.district || 'Bugweri District'}, Uganda`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  const channels = [
    {
      icon: MapPin,
      title: 'Visit the school',
      lines: [locationLine],
      note: contact?.po_box ? `P.O. Box ${contact.po_box}` : '',
      action: { label: 'Open a map search', href: mapsHref, external: true },
    },
    {
      icon: Mail,
      title: 'Write to us',
      lines: contact?.email ? [contact.email] : [],
      note: contact?.admissions_email ? `Admissions: ${contact.admissions_email}` : '',
      action: contact?.email ? { label: 'Email the school', href: `mailto:${contact.email}` } : null,
      fallback: 'The school’s official email address is being prepared for publication. Please use the enquiry form.',
    },
    {
      icon: Phone,
      title: 'Call the school',
      lines: contact?.phone_primary ? [contact.phone_primary] : [],
      note: contact?.phone_secondary || '',
      action: contact?.phone_primary
        ? { label: 'Call the school office', href: `tel:${String(contact.phone_primary).replace(/\s+/g, '')}` }
        : null,
      fallback: 'The school’s official telephone number is being prepared for publication. Please use the enquiry form.',
    },
    {
      icon: Clock,
      title: 'Office hours',
      lines: contact?.office_hours ? [contact.office_hours] : [],
      note: '',
      action: null,
      fallback: 'Office hours have not yet been published. Please send an enquiry and the school office will respond.',
    },
  ];

  return (
    <>
      <Seo
        title="Contact the School"
        description="Contact Tropical High School, Idudi, Bugweri District, Eastern Uganda. Send an enquiry to the school office about admissions, academics, boarding or a visit to the campus."
        path="/contact"
        image="/uploads/school/campus-1.webp"
      />

      <PageHero
        eyebrow={page.eyebrow || 'Contact us'}
        title={page.heading || 'We would be glad to hear from you.'}
        intro={
          page.intro ||
          'Use the form below to send an enquiry to the school office. Whether you are a parent, a prospective student, an alumnus or a partner, we welcome the conversation.'
        }
        imageUrl="/uploads/school/campus-5.webp"
        imageAlt="The school environment at Tropical High School, Idudi"
        breadcrumbs={[{ label: 'Contact' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#contact-form" className="btn-gold">
            Send an enquiry
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/admissions" className="btn-ghost-light">
            Admission enquiries
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      {/* Contact channels */}
      <section className="relative py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((channel, index) => (
              <Reveal key={channel.title} delay={index * 0.05}>
                <article className="flex h-full flex-col rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                    <channel.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">{channel.title}</h2>
                  {channel.lines.length ? (
                    <p className="mt-2 break-words text-sm leading-6 text-forest-900/70">{channel.lines.join(' · ')}</p>
                  ) : (
                    <p className="mt-2 text-xs leading-6 text-forest-900/50">{channel.fallback}</p>
                  )}
                  {channel.note ? <p className="mt-2 text-xs leading-6 text-forest-900/50">{channel.note}</p> : null}
                  {channel.action ? (
                    <a
                      href={channel.action.href}
                      {...(channel.action.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                      className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-forest-700 transition hover:gap-2.5 hover:text-forest-950"
                    >
                      {channel.action.label}
                      {channel.action.external ? (
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </a>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>

          {contact?.contact_note ? (
            <Reveal className="mt-6">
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
                    'The school is located in Idudi, Bugweri District, Eastern Uganda. Please contact the school office before visiting so that the right member of staff is available to meet you.'}
                </p>
                <dl className="mt-5 space-y-3 border-t border-forest-900/10 pt-5 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Address</dt>
                      <dd className="mt-1 leading-6 text-forest-900/75">{locationLine}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold uppercase tracking-[0.12em] text-forest-900/45">Before you travel</dt>
                      <dd className="mt-1 leading-6 text-forest-900/75">
                        Please send an enquiry first so that the office can confirm a convenient time.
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
                  enquiries. Messages sent through this page reach the office directly.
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
