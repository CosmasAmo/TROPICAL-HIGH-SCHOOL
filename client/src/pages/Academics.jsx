import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Library,
  Maximize2,
  Monitor,
  UserCheck,
  Wrench,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import GalleryLightbox from '../components/public/GalleryLightbox';
import { ErrorState, SectionLoader } from '../components/common/Loading';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { SITE_IMAGES, DEPARTMENT_IMAGES, getProgrammeImage, getProgrammeAlt } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

function splitCsv(value, fallback = []) {
  const list = String(value || '')
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length ? list : fallback;
}

const LOWER_SECONDARY_SUBJECTS = [
  'Biology',
  'Chemistry',
  'Physics',
  'Mathematics',
  'English',
  'Physical Education',
  'Entrepreneurship',
  'History & Political Education',
  'Agriculture',
  'Computer Studies',
  'Geography',
  'Literature',
  'CRE',
  'IRE',
  'Project',
];

const A_LEVEL_COMBINATIONS = [
  'BCM',
  'PCM',
  'PEM',
  'PCB',
  'BAG',
  'MEG',
  'MEA',
  'BCA',
  'HED',
  'HEL',
  'DEG',
  'GEA',
  'HLD',
  'HEI',
  'DEA',
  'HEG',
];

const VOCATIONAL_STUDIES = [
  'Bakery',
  'Computer Application',
  'Fashion & Design',
  'Electrical Installation',
  'Carpentry & Joinery',
];

const ENTRY_PATHWAYS = [
  {
    icon: UserCheck,
    title: 'Direct Admission',
    description:
      'Learners are admitted directly through the responsible admissions office at Tropical High School, Idudi.',
  },
  {
    icon: Building2,
    title: 'Organization Placement',
    description:
      'Some learners are admitted through partner organizations — for example, UWOF, Why Not Africa, and World Vision, among others.',
    partners: ['UWOF', 'Why Not Africa', 'World Vision'],
  },
];

const PERFORMANCE_IMAGES = [
  {
    id: 'uace-2025',
    url: SITE_IMAGES.uace2025BestPerformers,
    title: 'UACE 2025 UNEB Best Performers — Sciences & Arts',
    altText: 'Tropical High School Idudi UACE 2025 UNEB Best Performers in Sciences and Arts',
    caption:
      'Tropical High School, Idudi celebrates outstanding UACE 2025 UNEB results across both Sciences (led by Okello Joshua and Nabutono Fahima with 20 points each) and Arts.',
  },
  {
    id: 'uce-2025',
    url: SITE_IMAGES.uce2025BestPerformers,
    title: 'UCE 2025 UNEB Best Performers',
    altText: 'Tropical High School Idudi UCE 2025 UNEB Best Performers',
    caption:
      'Tropical High School, Idudi UCE 2025 UNEB Best Performers under the Lower Secondary Curriculum, led by Akao Daphine and fellow high achievers.',
  },
];

function expandUvtab(text) {
  if (!text) return text;
  if (/Uganda Vocational and Technical Assessment Board/i.test(text)) return text;
  return text.replace(/\bUVTAB\b/g, 'Uganda Vocational and Technical Assessment Board (UVTAB)');
}

export default function Academics() {
  const { settings } = useSettings();
  const page = withDefaults('academics_page', settings?.academics_page);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const lowerSecondarySubjects = splitCsv(page.lower_secondary_subjects, LOWER_SECONDARY_SUBJECTS);
  const aLevelCombinations = splitCsv(page.alevel_combinations, A_LEVEL_COMBINATIONS);
  const vocationalStudies = splitCsv(page.vocational_subjects, VOCATIONAL_STUDIES);

  const performanceImages = [
    {
      id: 'uace-2025',
      url: page.uace_image || SITE_IMAGES.uace2025BestPerformers,
      title: page.uace_title || PERFORMANCE_IMAGES[0].title,
      altText: page.uace_title || PERFORMANCE_IMAGES[0].altText,
      caption: page.uace_caption || PERFORMANCE_IMAGES[0].caption,
    },
    {
      id: 'uce-2025',
      url: page.uce_image || SITE_IMAGES.uce2025BestPerformers,
      title: page.uce_title || PERFORMANCE_IMAGES[1].title,
      altText: page.uce_title || PERFORMANCE_IMAGES[1].altText,
      caption: page.uce_caption || PERFORMANCE_IMAGES[1].caption,
    },
  ];

  const entryPathways = [
    {
      ...ENTRY_PATHWAYS[0],
      description: page.direct_admission_note || ENTRY_PATHWAYS[0].description,
    },
    {
      ...ENTRY_PATHWAYS[1],
      description: page.organization_admission_note || ENTRY_PATHWAYS[1].description,
    },
  ];

  const { data, loading, error, reload } = useAsyncData(async () => {
    const [programmesResponse, departmentsResponse, facilitiesResponse] = await Promise.all([
      api.get('/programmes'),
      api.get('/departments'),
      api.get('/facilities'),
    ]);
    return {
      programmes: programmesResponse.data.data.programmes || [],
      departments: departmentsResponse.data.data.departments || [],
      facilities: facilitiesResponse.data.data.facilities || [],
    };
  }, []);

  return (
    <>
      <Seo
        title="Academics, O-Level, A-Level & Vocational Programmes"
        description="Explore academics at Tropical High School, Idudi: Lower Secondary O-Level (S1–S4), Advanced Level (S5–S6), 2025 UNEB performance, and Uganda Vocational and Technical Assessment Board (UVTAB) vocational studies in Bakery, Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation."
        path="/academics"
        image={SITE_IMAGES.classroomStudy}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Academics'}
        title={page.heading || 'A broad-based curriculum, taught with purpose.'}
        intro={
          expandUvtab(page.intro) ||
          'Tropical High School offers O-Level, A-Level and Uganda Vocational and Technical Assessment Board (UVTAB) vocational learning under one roof. Our academic programme is supported by a computer laboratory with internet access, a science laboratory with the necessary equipment and a well-organised library.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.classroomStudy}
        imageAlt="Learning at Tropical High School"
        breadcrumbs={[{ label: 'Academics' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/admissions" className="btn-gold btn-sm">
            Admission enquiries
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a href="#subjects-offered" className="btn-ghost-light btn-sm">
            Subjects offered
          </a>
          <a href="#academic-performance" className="btn-ghost-light btn-sm">
            UNEB performance
          </a>
        </div>
      </PageHero>

      {/* Approach */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="eyebrow">{page.approach_heading || 'Teaching and learning'}</p>
            <h2 className="mt-4 text-3xl leading-[1.12] sm:text-4xl">
              {page.approach_title || 'Learning that connects theory to real life.'}
            </h2>
            <RichText text={expandUvtab(page.approach_body)} className="mt-7" />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { icon: GraduationCap, title: 'O-Level and A-Level', text: 'S1–S4 and S5–S6 in one school.' },
                { icon: FlaskConical, title: 'Science laboratory', text: 'Practical work supported by equipment.' },
                { icon: Monitor, title: 'Computer laboratory', text: 'Internet access and digital skills.' },
                { icon: Library, title: 'Library', text: 'Reading, research and independent study.' },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-forest-900/10 bg-white px-4 py-4">
                  <item.icon className="h-4 w-4 text-forest-600" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-forest-950">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-forest-900/50">{item.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <SmartImage
              src={page.approach_image || SITE_IMAGES.scienceFlame}
              alt="Science practicals at Tropical High School laboratory"
              className="aspect-[4/5] rounded-[2rem_7rem_2rem_7rem] shadow-lift"
            />
            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl border border-forest-900/10 bg-white/95 px-5 py-4 shadow-lift backdrop-blur sm:left-8 sm:right-auto sm:max-w-xs">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-forest-900/40">Our approach</p>
              <p className="mt-1 font-display text-lg leading-snug text-forest-900">Student-centred. Practical. Purposeful.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Academic Performance — UNEB Best Performers */}
      <section id="academic-performance" className="scroll-mt-24 bg-forest-950 py-20 text-cream sm:py-28">
        <div className="container-page">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-light">Academic Performance · UNEB Centre No. U3834</p>
              <h2 className="mt-4 text-3xl leading-[1.12] text-cream sm:text-4xl">
                {page.performance_heading || 'Celebrating our 2025 UNEB Best Performers.'}
              </h2>
              <p className="mt-4 text-sm leading-7 text-cream/70">
                {page.performance_intro}
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-200">
              <Award className="h-4 w-4" aria-hidden="true" />
              UCE &amp; UACE 2025 Results
            </span>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {performanceImages.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.08}>
                <article className="group flex h-full flex-col overflow-hidden rounded-4xl border border-cream/15 bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="relative block w-full overflow-hidden bg-forest-900 text-left focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label={`View full size: ${item.title}`}
                  >
                    <SmartImage
                      src={item.url}
                      alt={item.altText}
                      className="aspect-[4/3] w-full"
                      imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-forest-950/80 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-cream backdrop-blur transition group-hover:bg-gold-500 group-hover:text-forest-950">
                      <Maximize2 className="h-3 w-3" aria-hidden="true" />
                      Zoom results
                    </span>
                  </button>
                  <div className="p-6 sm:p-7">
                    <h3 className="font-display text-xl text-cream sm:text-2xl">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-7 text-cream/65">{item.caption}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <GalleryLightbox
        images={performanceImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />

      {/* Programmes & Entry Pathways */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Programmes & pathways"
            title="Pathways through the school."
            intro="Our programmes are designed to give learners a strong academic foundation and the practical confidence to use it."
          />

          {/* How Learners Join the School */}
          <Reveal className="mt-10">
            <div className="overflow-hidden rounded-4xl border border-forest-900/10 bg-cream/70 shadow-soft">
              <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
                <div className="p-6 sm:p-8 lg:p-10">
                  <p className="eyebrow">Joining Tropical High School</p>
                  <h3 className="mt-3 font-display text-2xl leading-tight text-forest-950 sm:text-3xl">
                    How learners join the school.
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-forest-900/65">
                    Learners join Tropical High School through the following admission pathways:
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {entryPathways.map((pathway) => (
                      <div
                        key={pathway.title}
                        className="rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft"
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-700">
                          <pathway.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h4 className="mt-4 font-sans text-sm font-semibold text-forest-950">{pathway.title}</h4>
                        <p className="mt-2 text-xs leading-6 text-forest-900/65">{pathway.description}</p>
                        {pathway.partners?.length ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {pathway.partners.map((partner) => (
                              <span
                                key={partner}
                                className="rounded-full border border-gold-400/40 bg-gold-50/70 px-2.5 py-0.5 text-[0.65rem] font-semibold text-forest-900"
                              >
                                {partner}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative min-h-64 lg:min-h-full">
                  <SmartImage
                    src={page.pathways_image || SITE_IMAGES.studentsStaffRoom}
                    alt="Tropical High School students outside the staff room in Idudi"
                    className="h-full w-full"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          {loading ? (
            <div className="mt-12">
              <SectionLoader rows={2} />
            </div>
          ) : error ? (
            <div className="mt-12">
              <ErrorState message={error} onRetry={reload} />
            </div>
          ) : data?.programmes?.length ? (
            <div className="mt-12 space-y-6">
              {data.programmes.map((programme, index) => (
                <Reveal key={programme.id} delay={index * 0.04}>
                  <article
                    className={cn(
                      'grid overflow-hidden rounded-4xl border border-forest-900/10 bg-cream/60 shadow-soft lg:grid-cols-2',
                      index % 2 === 1 && 'lg:[&>div:first-child]:order-2',
                    )}
                  >
                    <SmartImage
                      src={getProgrammeImage(programme)}
                      alt={getProgrammeAlt(programme)}
                      className="min-h-64 w-full lg:min-h-full"
                    />
                    <div className="p-6 sm:p-8 lg:p-10">
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
                        {expandUvtab(programme.level)}
                      </p>
                      <h3 className="mt-3 text-2xl leading-tight sm:text-3xl">{expandUvtab(programme.title)}</h3>
                      <p className="mt-4 text-sm leading-7 text-forest-900/65">{expandUvtab(programme.summary)}</p>
                      {programme.highlights?.length ? (
                        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                          {programme.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-xs leading-5 text-forest-900/60">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" aria-hidden="true" />
                              {expandUvtab(item)}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {programme.description ? (
                        <details className="group mt-5 border-t border-forest-900/10 pt-4">
                          <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-[0.12em] text-forest-700 transition hover:text-forest-950">
                            More about this programme
                            <span className="ml-1 inline-block transition group-open:rotate-90">›</span>
                          </summary>
                          <RichText text={expandUvtab(programme.description)} className="mt-4 text-sm" />
                        </details>
                      ) : null}
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link to="/admissions" className="btn-primary btn-sm">
                          Apply or enquire
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        {programme.duration ? (
                          <span className="text-[0.68rem] font-medium uppercase tracking-[0.1em] text-forest-900/40">
                            {programme.duration}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-3xl border border-dashed border-forest-900/15 bg-cream/60 p-8 text-center text-sm text-forest-900/50">
              Programme information will be published here shortly. Please contact the school office for the current academic
              offer.
            </p>
          )}
        </div>
      </section>

      {/* Subjects Offered Across School Levels */}
      <section id="subjects-offered" className="scroll-mt-24 py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Curriculum & Subjects"
            title={page.subjects_heading || 'Subjects offered at different levels'}
            intro="Explore the subjects, A-Level combinations and Uganda Vocational and Technical Assessment Board (UVTAB) vocational studies taught at Tropical High School."
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {/* Lower Secondary Level */}
            <Reveal delay={0}>
              <article className="flex h-full flex-col rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-800 text-cream">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-forest-700">
                    O-Level · S.1 – S.4
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl leading-snug text-forest-950">Lower Secondary Level</h3>
                <p className="mt-2.5 text-sm leading-7 text-forest-900/60">
                  Delivered under Uganda’s New Lower Secondary Curriculum, combining core academics with hands-on project
                  work.
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {lowerSecondarySubjects.map((subject) => (
                    <li
                      key={subject}
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-xs font-medium',
                        subject === 'Project'
                          ? 'border-gold-400/60 bg-gold-50 font-semibold text-forest-950'
                          : 'border-forest-900/10 bg-cream/70 text-forest-900',
                      )}
                    >
                      {subject}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>

            {/* Advanced Secondary Level */}
            <Reveal delay={0.06}>
              <article className="flex h-full flex-col rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-800 text-cream">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-forest-700">
                    A-Level · S.5 – S.6
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl leading-snug text-forest-950">Advanced Secondary Level</h3>
                <p className="mt-2.5 text-sm leading-7 text-forest-900/60">
                  Science and Arts subject combinations preparing candidates for university and professional pathways:
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {aLevelCombinations.map((combo) => (
                    <li
                      key={combo}
                      className="rounded-full border border-forest-900/10 bg-forest-50/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-forest-900"
                    >
                      {combo}
                    </li>
                  ))}
                  <li className="rounded-full border border-dashed border-forest-900/20 px-3 py-1.5 text-xs font-medium text-forest-900/60">
                    among others
                  </li>
                </ul>
                <div className="mt-auto pt-5">
                  <p className="rounded-2xl border border-gold-400/35 bg-gold-50/60 px-4 py-3 text-xs leading-6 text-forest-900/80">
                    <strong className="font-semibold text-forest-950">Compulsory &amp; Subsidiary Papers:</strong>{' '}
                    {page.alevel_subsidiary_note}
                  </p>
                </div>
              </article>
            </Reveal>

            {/* O-Level Vocational Studies (S.1 - S.3) */}
            <Reveal delay={0.12}>
              <article className="flex h-full flex-col rounded-4xl border border-forest-900/10 bg-forest-950 p-6 text-cream shadow-soft sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-400 text-forest-950">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-gold-400/35 bg-gold-400/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-gold-200">
                    S.1 – S.3 · UVTAB
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl leading-snug text-cream">O-Level Vocational Studies</h3>
                <p className="mt-2.5 text-sm leading-7 text-cream/70">
                  Assessed under the{' '}
                  <strong className="font-semibold text-gold-200">
                    Uganda Vocational and Technical Assessment Board (UVTAB)
                  </strong>
                  , equipping Senior One to Senior Three learners with practical, income-generating skills:
                </p>
                <ul className="mt-5 space-y-2.5">
                  {vocationalStudies.map((trade) => (
                    <li
                      key={trade}
                      className="flex items-center gap-2.5 rounded-2xl border border-cream/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-cream"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                      {trade}
                    </li>
                  ))}
                  <li className="px-1 pt-1 text-xs text-cream/55">…and other practical skills.</li>
                </ul>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Departments"
            title={page.departments_heading || 'Departments and learning areas'}
            intro="Our learning areas bring together subject teaching, practical work and the wider life of the school."
          />
          {data?.departments?.length ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.departments.map((department, index) => {
                const namedDeptImages = {
                  sciences: page.dept_sciences_image,
                  'arts-and-humanities': page.dept_arts_image,
                  'vocational-and-technical-studies': page.dept_vocational_image,
                };
                const deptImage =
                  namedDeptImages[department.slug] ||
                  page.department_images?.[department.slug] ||
                  DEPARTMENT_IMAGES[department.slug] ||
                  (index === 0
                    ? SITE_IMAGES.sciencePractical
                    : index === 1
                      ? SITE_IMAGES.classroomStudy
                      : SITE_IMAGES.fashionDesign);
                return (
                  <Reveal key={department.id} delay={index * 0.05}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-4xl border border-forest-900/10 bg-cream/40 shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-forest-950">
                        <SmartImage
                          src={deptImage}
                          alt={department.name}
                          className="h-full w-full"
                          imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
                        />
                        <span className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-2xl bg-forest-950/85 text-cream shadow-sm backdrop-blur-md">
                          {index === 0 ? (
                            <FlaskConical className="h-5 w-5" aria-hidden="true" />
                          ) : index === 1 ? (
                            <BookOpen className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Wrench className="h-5 w-5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="text-xl leading-snug">{department.name}</h3>
                        <p className="mt-3 text-sm leading-7 text-forest-900/60">
                          {expandUvtab(department.description)}
                        </p>
                        {department.subjects?.length ? (
                          <ul className="mt-5 flex flex-wrap gap-2">
                            {department.subjects.map((subject) => (
                              <li
                                key={subject.id}
                                className="rounded-full border border-forest-900/10 bg-white px-3 py-1.5 text-[0.68rem] font-medium text-forest-800"
                              >
                                {subject.name}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <p className="mt-10 text-sm text-forest-900/50">Department information will be published here shortly.</p>
          )}
        </div>
      </section>

      {/* Calendar + support */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div className="h-full rounded-4xl border border-forest-900/10 bg-white p-7 shadow-soft sm:p-9">
              <Calculator className="h-6 w-6 text-forest-600" aria-hidden="true" />
              <h2 className="mt-4 text-2xl sm:text-3xl">{page.calendar_heading || 'Academic calendar'}</h2>
              <p className="mt-4 text-sm leading-7 text-forest-900/65">
                {page.calendar_note ||
                  'Term dates and the current academic calendar are published by the school office. Please contact the school for the latest reporting and examination schedule.'}
              </p>
              <Link to="/contact" className="btn-outline btn-sm mt-6">
                Ask about dates
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="h-full rounded-4xl border border-forest-900/10 bg-forest-950 p-7 text-cream sm:p-9">
              <p className="eyebrow eyebrow-light">Learning spaces</p>
              <h2 className="mt-4 text-2xl text-cream sm:text-3xl">Classrooms, laboratories and a library.</h2>
              <p className="mt-4 text-sm leading-7 text-cream/60">
                Our academic work is supported by adequate classrooms, a computer laboratory with internet access, a science
                laboratory equipped for practical work, and a well-organised library.
              </p>
              <Link to="/facilities" className="btn-gold btn-sm mt-6">
                Explore facilities
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
