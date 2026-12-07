import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import { ErrorState } from '../components/common/Loading';
import AdmissionForm from '../components/public/AdmissionForm';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

const FACTS = [
  {
    icon: GraduationCap,
    title: 'S1 to S6',
    note: 'O-Level (S1–S4) and A-Level (S5–S6), with science and arts subjects.',
  },
  {
    icon: BedDouble,
    title: 'Day and boarding',
    note: 'Boys and girls are admitted into both the day and boarding sections.',
  },
  {
    icon: BadgeCheck,
    title: 'UNEB Centre No. U3834',
    note: 'Licensed and registered under the Ministry of Education and Sports.',
  },
  {
    icon: MapPin,
    title: 'Idudi, Bugweri',
    note: 'The school is located in Idudi, Bugweri District, Eastern Uganda.',
  },
];

const FEES_STRUCTURE = [
  {
    classLabel: 'S.2, S.3 and S.4',
    levelNote: 'Lower Secondary (O-Level)',
    boarding: 'UGX 680,000',
    day: 'UGX 280,000',
  },
  {
    classLabel: 'S.6',
    levelNote: 'Advanced Secondary (A-Level)',
    boarding: 'UGX 700,000',
    day: 'UGX 300,000',
  },
];

function expandUvtab(text) {
  if (!text || /Uganda Vocational and Technical Assessment Board/i.test(text)) return text;
  return text.replace(/\bUVTAB\b/g, 'Uganda Vocational and Technical Assessment Board (UVTAB)');
}

function InfoSkeleton() {
  return (
    <div className="container-page py-16 sm:py-24" role="status" aria-label="Loading admission information">
      <div className="grid gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-4xl border border-forest-900/10 bg-white p-7">
            <div className="skeleton h-10 w-10 rounded-2xl" />
            <div className="skeleton mt-5 h-6 w-2/3 rounded-full" />
            <div className="skeleton mt-4 h-4 w-full rounded-full" />
            <div className="skeleton mt-2 h-4 w-5/6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admissions() {
  const { settings, profile } = useSettings();
  const page = withDefaults('admissions_page', settings?.admissions_page);
  const feesRows = Array.isArray(page.fees_rows) && page.fees_rows.length ? page.fees_rows : FEES_STRUCTURE;
  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get('/admissions');
    return response.data;
  }, []);

  const info = data?.info || {};
  const faqs = data?.faqs || [];

  return (
    <>
      <Seo
        title="Admissions & Fees Structure — O-Level and A-Level"
        description="Admissions and school fees structure at Tropical High School, Idudi: boys and girls are admitted into O-Level (S1–S4) and A-Level (S5–S6), day and boarding. Start an online admission enquiry with the school office."
        path="/admissions"
        image={SITE_IMAGES.gate}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Admissions'}
        title={page.heading || 'Join a school where dreams are made real.'}
        intro={
          page.intro ||
          'Tropical High School admits boys and girls into O-Level (S1–S4) and A-Level (S5–S6), in both the day and boarding sections. The admission process begins with an enquiry to the school office.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.gate}
        imageAlt="Tropical High School campus gates and student assembly in Idudi, Bugweri District"
        breadcrumbs={[{ label: 'Admissions' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#admission-form" className="btn-gold">
            Start an admission enquiry
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href="#fees-structure" className="btn-ghost-light">
            <Banknote className="h-4 w-4" aria-hidden="true" />
            School fees structure
          </a>
          <Link to="/contact" className="btn-ghost-light">
            Talk to the school
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      {/* Admission facts */}
      <section className="py-14 sm:py-16">
        <div className="container-page grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((fact, index) => (
            <Reveal key={fact.title} delay={index * 0.05}>
              <div className="h-full rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-700">
                  <fact.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-sans text-sm font-semibold text-forest-950">{fact.title}</h2>
                <p className="mt-2 text-xs leading-6 text-forest-900/55">{fact.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* School Fees Structure */}
      <section id="fees-structure" className="scroll-mt-24 bg-white py-16 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="School Fees"
            title={page.fees_heading || 'School fees structure'}
            intro={page.fees_intro || 'Please note the following about our school fees across the boarding and day sections.'}
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
            <Reveal>
              <div className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left">
                    <thead>
                      <tr className="bg-forest-950 text-cream">
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em]">Class</th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em]">Boarding section</th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em]">Day section</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-forest-900/10">
                      {feesRows.map((row, idx) => (
                        <tr key={`${row.classLabel}-${idx}`} className="transition hover:bg-cream/50">
                          <td className="px-6 py-5">
                            <p className="font-display text-xl font-medium text-forest-950">{row.classLabel}</p>
                            {row.levelNote ? <p className="mt-0.5 text-xs text-forest-900/50">{row.levelNote}</p> : null}
                          </td>
                          <td className="px-6 py-5">
                            <span className="font-display text-xl font-semibold text-forest-900 sm:text-2xl">
                              {row.boarding}
                            </span>
                            <span className="mt-0.5 block text-[0.68rem] uppercase tracking-[0.12em] text-forest-900/45">
                              per term
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <span className="font-display text-xl font-semibold text-forest-900 sm:text-2xl">
                              {row.day}
                            </span>
                            <span className="mt-0.5 block text-[0.68rem] uppercase tracking-[0.12em] text-forest-900/45">
                              per term
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-forest-900/10 bg-cream/60 px-6 py-4 text-xs leading-6 text-forest-900/65">
                  {page.fees_note}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-4xl border border-gold-400/35 bg-gold-50/60 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-800 text-cream">
                    <Banknote className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-2xl text-forest-950">Fees &amp; bursary enquiries</h3>
                </div>
                <p className="mt-4 text-sm leading-7 text-forest-900/70">
                  {page.bursary_note}
                </p>
                <div className="mt-5 space-y-2 border-t border-forest-900/10 pt-4 text-xs text-forest-900/75">
                  <p className="flex items-center gap-2 font-semibold text-forest-950">
                    <Phone className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                    Call the school office:
                  </p>
                  <p className="flex flex-wrap gap-x-3 gap-y-1">
                    <a href="tel:0782279595" className="font-medium hover:underline">
                      0782 279 595
                    </a>
                    <a href="tel:0700182868" className="font-medium hover:underline">
                      0700 182 868
                    </a>
                    <a href="tel:0752755855" className="font-medium hover:underline">
                      0752 755 855
                    </a>
                  </p>
                </div>
                <a href="#admission-form" className="btn-primary btn-sm mt-6">
                  Start an admission enquiry
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {loading ? (
        <InfoSkeleton />
      ) : error ? (
        <div className="container-page py-16">
          <ErrorState
            title="Admission information is unavailable"
            message={error}
            onRetry={reload}
          />
        </div>
      ) : (
        <>
          {/* Requirements and procedure */}
          <section className="py-16 sm:py-24">
            <div className="container-page">
              {info.intro ? (
                <Reveal className="mx-auto max-w-3xl text-center">
                  <p className="eyebrow justify-center">Before you apply</p>
                  <p className="mt-5 text-[1.02rem] leading-8 text-forest-900/70">{info.intro}</p>
                </Reveal>
              ) : null}

              <div className="mt-12 grid gap-6 lg:grid-cols-2">
                {info.requirements?.length ? (
                  <Reveal>
                    <div className="h-full rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
                      <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-800 text-cream">
                          <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl">{page.requirements_heading || 'What you will need'}</h2>
                      </div>
                      <ul className="mt-6 space-y-3">
                        {info.requirements.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm leading-7 text-forest-900/70">
                            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                ) : null}

                {info.procedure?.length ? (
                  <Reveal delay={0.08}>
                    <div className="h-full rounded-4xl border border-forest-900/10 bg-forest-950 p-6 text-cream sm:p-8">
                      <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-400 text-forest-950">
                          <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl text-cream">{page.procedure_heading || 'How the process works'}</h2>
                      </div>
                      <ol className="mt-6 space-y-5">
                        {info.procedure.map((step, index) => (
                          <li key={step} className="flex gap-4">
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-cream/20 font-display text-xs text-gold-200">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <p className="text-sm leading-7 text-cream/65">{step}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </Reveal>
                ) : null}
              </div>
            </div>
          </section>

          {/* Documents and dates */}
          {(info.documents?.length || info.datesNote) && (
            <section className="pb-16 sm:pb-20">
              <div className="container-page grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                {info.documents?.length ? (
                  <Reveal>
                    <div className="rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
                      <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                          <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl">{page.documents_heading || 'Documents requested with your application'}</h2>
                      </div>
                      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                        {info.documents.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-cream/60 px-4 py-3 text-xs leading-6 text-forest-900/70"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                ) : null}

                {info.datesNote ? (
                  <Reveal delay={0.08}>
                    <div className="h-full rounded-4xl border border-gold-400/40 bg-gold-50/70 p-6 sm:p-8">
                      <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-800 text-cream">
                          <CalendarDays className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl">{page.dates_heading || 'Intake and reporting dates'}</h2>
                      </div>
                      <p className="mt-5 text-sm leading-7 text-forest-900/70">{info.datesNote}</p>
                      <Link to="/contact" className="btn-primary btn-sm mt-6">
                        Ask about the current intake
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Reveal>
                ) : null}
              </div>
            </section>
          )}

          {/* Enquiry form */}
          <section id="admission-form" className="scroll-mt-24 bg-white py-16 sm:py-24">
            <div className="container-page">
              <SectionHeading
                eyebrow="Admission enquiry"
                title={page.form_heading || 'Start an admission enquiry'}
                intro={
                  page.form_intro ||
                  'Complete the form below and attach the requested documents. The school office will use your details to guide you through the admission process.'
                }
                action={
                  <div className="rounded-3xl border border-forest-900/10 bg-cream/60 p-5 text-xs leading-6 text-forest-900/60 lg:max-w-xs">
                    <p className="flex items-start gap-2 font-semibold text-forest-900">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                      What happens after you send this?
                    </p>
                    <p className="mt-2">
                      The school office reviews your enquiry and contacts you using the email address or telephone number you
                      provide. Admission decisions and placement are made by the school.
                    </p>
                  </div>
                }
              />

              <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
                <Reveal>
                  <AdmissionForm />
                </Reveal>

                <Reveal delay={0.08} className="space-y-4">
                  <div className="overflow-hidden rounded-3xl border border-forest-900/10 bg-cream/60">
                    <SmartImage
                      src={page.visit_image || SITE_IMAGES.studentsAdminBlock}
                      alt="Students outside the Administration Block at Tropical High School, Idudi"
                      className="aspect-[16/10] w-full"
                    />
                    <div className="p-6">
                      <h3 className="text-xl">Prefer to visit?</h3>
                      <p className="mt-3 text-sm leading-7 text-forest-900/60">
                        The school is in Idudi, Bugweri District, Eastern Uganda. Please contact the school office before
                        visiting so that the right member of staff is available to meet you.
                      </p>
                      <Link to="/contact" className="btn-outline btn-sm mt-5">
                        Contact and directions
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-forest-900/10 bg-forest-950 p-6 text-cream">
                    <p className="eyebrow eyebrow-light">School facts</p>
                    <dl className="mt-5 space-y-3 text-sm">
                      <div className="flex items-baseline justify-between gap-4 border-b border-cream/10 pb-3">
                        <dt className="text-cream/50">Levels</dt>
                        <dd className="text-right font-medium text-cream">S1–S6</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-cream/10 pb-3">
                        <dt className="text-cream/50">Sections</dt>
                        <dd className="text-right font-medium text-cream">Day &amp; boarding</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-cream/10 pb-3">
                        <dt className="text-cream/50">UNEB centre</dt>
                        <dd className="text-right font-medium text-cream">{profile.unebCentre || 'U3834'}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-cream/50">Location</dt>
                        <dd className="text-right font-medium text-cream">
                          {profile.location || 'Idudi'}, {profile.district || 'Bugweri'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* FAQs */}
          {faqs.length ? (
            <section className="py-16 sm:py-24">
              <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                <Reveal>
                  <p className="eyebrow">Questions</p>
                  <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{page.faq_heading || 'Admission questions'}</h2>
                  <p className="mt-4 text-sm leading-7 text-forest-900/60">
                    If your question is not answered here, the school office will be glad to help.
                  </p>
                  <Link to="/contact" className="btn-primary btn-sm mt-6">
                    Ask the school office
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Reveal>

                <Reveal delay={0.08}>
                  <div className="divide-y divide-forest-900/10 overflow-hidden rounded-4xl border border-forest-900/10 bg-white">
                    {faqs.map((faq) => (
                      <details key={faq.id} className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-sm font-semibold text-forest-950 transition hover:bg-cream/70 sm:px-6">
                          <span>{faq.question}</span>
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-forest-900/15 text-forest-800 transition group-open:rotate-45">
                            <span className="relative block h-3 w-3" aria-hidden="true">
                              <span className="absolute left-0 top-1/2 h-0.5 w-3 -translate-y-1/2 rounded bg-current" />
                              <span className="absolute left-1/2 top-0 h-3 w-0.5 -translate-x-1/2 rounded bg-current" />
                            </span>
                          </span>
                        </summary>
                        <div className="px-5 pb-5 text-sm leading-7 text-forest-900/65 sm:px-6">
                          {expandUvtab(faq.answer)}
                        </div>
                      </details>
                    ))}
                  </div>
                </Reveal>
              </div>
            </section>
          ) : null}
        </>
      )}

      {/* Closing note */}
      <section className="pb-20 sm:pb-28">
        <div className="container-page">
          <div className="rounded-4xl border border-gold-400/30 bg-gold-50/50 px-6 py-8 sm:px-10 sm:py-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow">A note on admission</p>
                <p className="mt-4 text-sm leading-7 text-forest-900/70">
                  {info.closingNote ||
                    page.closing_note ||
                    'Submitting an online enquiry does not by itself confirm a place at Tropical High School. Admission decisions and placement are made by the school.'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <a href="#admission-form" className="btn-primary btn-sm">
                  Make an enquiry
                </a>
                <Link to="/contact" className="btn-outline btn-sm">
                  Contact the school
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
