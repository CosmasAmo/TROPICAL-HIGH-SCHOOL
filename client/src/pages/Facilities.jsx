import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Building2, CheckCircle2, Info, Sparkles } from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import IconBadge from '../components/public/IconBadge';
import { EmptyState, ErrorState } from '../components/common/Loading';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

const FACILITY_DEFAULT_IMAGES = {
  classrooms: SITE_IMAGES.classroomStudy,
  'computer-laboratory': SITE_IMAGES.computerLab,
  'science-laboratory': SITE_IMAGES.scienceFlame,
  library: SITE_IMAGES.classroomRevision,
  'day-and-boarding-sections': SITE_IMAGES.campusWalkway,
};

function FacilitySkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading facilities">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-4xl border border-forest-900/10 bg-white p-6">
          <div className="skeleton h-12 w-12 rounded-2xl" />
          <div className="skeleton mt-5 h-6 w-2/3 rounded-full" />
          <div className="skeleton mt-4 h-4 w-full rounded-full" />
          <div className="skeleton mt-2 h-4 w-5/6 rounded-full" />
          <div className="mt-5 flex gap-2">
            <div className="skeleton h-6 w-20 rounded-full" />
            <div className="skeleton h-6 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FacilityCard({ facility, index }) {
  const displayImage = facility.imageUrl || FACILITY_DEFAULT_IMAGES[facility.slug];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:border-forest-700/20 hover:shadow-lift">
      {displayImage ? (
        <SmartImage
          src={displayImage}
          alt={facility.imageAlt || facility.title}
          className="aspect-[16/10] w-full"
          imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
        />
      ) : (
        <div className="relative flex aspect-[16/7] items-center justify-between overflow-hidden bg-forest-950 px-6">
          <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-forest-700/40 blur-2xl" aria-hidden="true" />
          <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-cream/15 bg-white/5 text-gold-300">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="relative font-display text-5xl text-cream/10">{String(index + 1).padStart(2, '0')}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <IconBadge name={facility.icon} />
          <span className="font-display text-xl text-forest-900/15">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h2 className="mt-5 text-xl leading-snug">{facility.title}</h2>
        <p className="mt-3 text-sm leading-7 text-forest-900/60">{facility.summary}</p>

        {facility.features?.length ? (
          <ul className="mt-5 flex flex-wrap gap-2">
            {facility.features.slice(0, 4).map((feature) => (
              <li
                key={feature}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-cream/70 px-3 py-1.5 text-[0.68rem] font-medium leading-5 text-forest-900/65"
              >
                <CheckCircle2 className="h-3 w-3 shrink-0 text-forest-600" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        {facility.description ? (
          <details className="group mt-5 border-t border-forest-900/10 pt-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
              More about this facility
              <span className="grid h-5 w-5 place-items-center rounded-full border border-forest-900/15 transition group-open:rotate-45">
                <span className="relative block h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-0.5 w-2.5 -translate-y-1/2 rounded bg-current" />
                  <span className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 rounded bg-current" />
                </span>
              </span>
            </summary>
            <RichText text={facility.description} className="mt-3 text-sm" />
          </details>
        ) : null}
      </div>
    </article>
  );
}

export default function Facilities() {
  const { settings, profile } = useSettings();
  const page = withDefaults('facilities_page', settings?.facilities_page);
  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get('/facilities');
    return response.data.facilities || [];
  }, []);
  const facilities = data || [];

  return (
    <>
      <Seo
        title="Facilities — Classrooms, Laboratories, Library and Boarding"
        description="Explore the learning environment at Tropical High School, Idudi: classrooms, a computer laboratory with internet access, a science laboratory, a library and day and boarding sections."
        path="/facilities"
        image={SITE_IMAGES.campusWalkway}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Facilities'}
        title={page.heading || 'Spaces that support learning, research and innovation.'}
        intro={
          page.intro ||
          'Tropical High School’s learning environment includes the classrooms, laboratories, library and boarding facilities that support day-to-day school life.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.campusWalkway}
        imageAlt="Tropical High School campus grounds in Idudi"
        breadcrumbs={[{ label: 'Facilities' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#facilities-list" className="btn-gold">
            Explore the facilities
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/contact" className="btn-ghost-light">
            Arrange a visit
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section id="facilities-list" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Learning environment"
            title="The spaces behind the school day."
            intro="Each space below supports a different part of learning at Tropical High School, from daily lessons and practical science to independent reading and boarding life."
          />

          <div className="mt-12">
            {loading ? (
              <FacilitySkeleton />
            ) : error ? (
              <ErrorState
                title="Facilities could not be loaded"
                message={error}
                onRetry={reload}
              />
            ) : facilities.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {facilities.map((facility, index) => (
                  <Reveal key={facility.id} delay={index * 0.05}>
                    <FacilityCard facility={facility} index={index} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Facility information is being prepared"
                message="The school will publish details of its facilities here. Please contact the school office for current information."
                action={
                  <Link to="/contact" className="btn-primary btn-sm">
                    Contact the school
                  </Link>
                }
              />
            )}
          </div>

          {page.note ? (
            <Reveal className="mt-8">
              <div className="flex items-start gap-3 rounded-3xl border border-gold-400/30 bg-gold-50/50 px-5 py-4 text-sm leading-7 text-forest-900/65">
                <Info className="mt-1 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                <p>{page.note}</p>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* Learning environment */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <Reveal className="relative">
            <SmartImage
              src={page.environment_image || SITE_IMAGES.scienceFlame}
              alt="Practical learning and science equipment at Tropical High School"
              className="aspect-[4/5] rounded-[7rem_2rem_2rem_2rem] shadow-lift"
            />
            <div className="absolute -bottom-6 -right-3 max-w-[16rem] rounded-3xl border border-forest-900/10 bg-cream p-5 shadow-lift sm:-right-6">
              <Sparkles className="h-5 w-5 text-gold-500" aria-hidden="true" />
              <p className="mt-2 font-display text-lg leading-snug text-forest-900">
                Learning, research and innovation, supported by the right spaces.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="eyebrow">Teaching and learning</p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">A conducive environment for real work.</h2>
            <RichText text={profile.philosophy} className="mt-6" />
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/academics" className="btn-primary btn-sm">
                Explore academics
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/school-life" className="btn-outline btn-sm">
                School life
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="container-page">
          <div className="rounded-4xl border border-gold-400/30 bg-gold-50/50 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="mx-auto max-w-2xl text-3xl leading-tight sm:text-4xl">
              The best way to understand the school is to visit.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-forest-900/60">
              Contact the school office before travelling so that the right member of staff is available to show you around and
              answer your questions.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/contact" className="btn-primary btn-sm">
                Arrange a visit
              </Link>
              <Link to="/admissions" className="btn-outline btn-sm">
                Admission enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
