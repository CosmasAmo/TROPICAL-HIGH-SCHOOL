import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Library,
  Monitor,
  Wrench,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import { ErrorState, SectionLoader } from '../components/common/Loading';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { SITE_IMAGES, DEPARTMENT_IMAGES, getProgrammeImage, getProgrammeAlt } from '../lib/siteImages';

export default function Academics() {
  const { settings } = useSettings();
  const page = settings?.academics_page || {};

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
        description="Explore academics at Tropical High School, Idudi: O-Level (S1–S4), A-Level (S5–S6), science and arts subjects, and UVTAB vocational programmes in Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation."
        path="/academics"
        image={SITE_IMAGES.classroomStudy}
      />

      <PageHero
        eyebrow={page.eyebrow || 'Academics'}
        title={page.heading || 'A broad-based curriculum, taught with purpose.'}
        intro={
          page.intro ||
          'Tropical High School offers O-Level, A-Level and vocational learning under one roof. Our academic programme is supported by a computer laboratory with internet access, a science laboratory with the necessary equipment and a well-organised library.'
        }
        imageUrl={SITE_IMAGES.classroomStudy}
        imageAlt="Learning at Tropical High School"
        breadcrumbs={[{ label: 'Academics' }]}
      >
        <Link to="/admissions" className="btn-gold btn-sm">
          Admission enquiries
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </PageHero>

      {/* Approach */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="eyebrow">{page.approach_heading || 'Teaching and learning'}</p>
            <h2 className="mt-4 text-3xl leading-[1.12] sm:text-4xl">Learning that connects theory to real life.</h2>
            <RichText text={page.approach_body} className="mt-7" />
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
              src={SITE_IMAGES.scienceFlame}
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

      {/* Programmes */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Programmes"
            title="Pathways through the school."
            intro="Our programmes are designed to give learners a strong academic foundation and the practical confidence to use it."
          />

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
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-forest-600">{programme.level}</p>
                      <h3 className="mt-3 text-2xl leading-tight sm:text-3xl">{programme.title}</h3>
                      <p className="mt-4 text-sm leading-7 text-forest-900/65">{programme.summary}</p>
                      {programme.highlights?.length ? (
                        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                          {programme.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-xs leading-5 text-forest-900/60">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" aria-hidden="true" />
                              {item}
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
                          <RichText text={programme.description} className="mt-4 text-sm" />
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

      {/* Departments */}
      <section className="py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Departments"
            title={page.departments_heading || 'Departments and learning areas'}
            intro="Our learning areas bring together subject teaching, practical work and the wider life of the school."
          />
          {data?.departments?.length ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.departments.map((department, index) => {
                const deptImage =
                  DEPARTMENT_IMAGES[department.slug] ||
                  (index === 0
                    ? SITE_IMAGES.sciencePractical
                    : index === 1
                      ? SITE_IMAGES.classroomStudy
                      : SITE_IMAGES.fashionDesign);
                return (
                  <Reveal key={department.id} delay={index * 0.05}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift">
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
                        <p className="mt-3 text-sm leading-7 text-forest-900/60">{department.description}</p>
                        {department.subjects?.length ? (
                          <ul className="mt-5 flex flex-wrap gap-2">
                            {department.subjects.map((subject) => (
                              <li
                                key={subject.id}
                                className="rounded-full border border-forest-900/10 bg-forest-50/60 px-3 py-1.5 text-[0.68rem] font-medium text-forest-800"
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
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div className="h-full rounded-4xl border border-forest-900/10 bg-cream p-7 sm:p-9">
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
