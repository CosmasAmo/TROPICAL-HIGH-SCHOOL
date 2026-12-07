import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Images,
  MapPin,
  Quote,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import Reveal from '../components/common/Reveal';
import SmartImage from '../components/common/SmartImage';
import SectionHeading from '../components/common/SectionHeading';
import IconBadge from '../components/public/IconBadge';
import NewsCard from '../components/public/NewsCard';
import EventCard from '../components/public/EventCard';
import TestimonialCard from '../components/public/TestimonialCard';
import HeroSlider from '../components/public/HeroSlider';
import { PageLoader } from '../components/common/Loading';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { SITE_IMAGES, getProgrammeImage, getProgrammeAlt } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

const FALLBACK_STATS = [
  { value: '2016', label: 'Founded' },
  { value: 'S1–S6', label: 'Levels' },
  { value: 'Day & Boarding', label: 'Sections' },
  { value: 'U3834', label: 'UNEB Centre' },
];

const FALLBACK_WHY = [
  {
    icon: 'GraduationCap',
    title: 'Two secondary pathways',
    description: 'O-Level (S1–S4) and A-Level (S5–S6), with science and arts subjects in a mixed day and boarding setting.',
  },
  {
    icon: 'Hammer',
    title: 'Practical, career-ready skills',
    description:
      'Uganda Vocational and Technical Assessment Board (UVTAB) vocational learning in Bakery, Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.',
  },
  {
    icon: 'Lightbulb',
    title: 'Student-centred teaching',
    description: 'A pedagogy that combines theory with practice, projects and the real-world challenges learners will meet beyond school.',
  },
  {
    icon: 'HeartHandshake',
    title: 'A conducive learning environment',
    description: 'A safe, stimulating and exciting environment where children can feel inspired, confident and valued.',
  },
  {
    icon: 'Sparkles',
    title: 'Support for able learners in need',
    description: 'Bursaries are available to learners who are financially disadvantaged yet gifted academically.',
  },
  {
    icon: 'Trophy',
    title: 'A platform for talent',
    description: 'Music, dance and drama, debate, public speaking, poetry, sport and inter-house competition.',
  },
];

const FALLBACK_VALUES = [
  { title: 'Respect for one another', description: 'A school community built on dignity, consideration and mutual respect.' },
  { title: 'Self-esteem', description: 'Learners are supported to speak up, participate and take responsibility.' },
  { title: 'God-fearing', description: 'Our motto, In God We Trust, shapes the character we seek to build.' },
];

const expandUvtab = (text) => {
  if (!text || /Uganda Vocational and Technical Assessment Board/i.test(text)) return text;
  return text.replace(/\bUVTAB\b/g, 'Uganda Vocational and Technical Assessment Board (UVTAB)');
};

export default function Home() {
  const { settings, profile, coreValues, loading: settingsLoading, error: settingsError } = useSettings();

  const hero = settings?.home_hero || {};
  const slider = settings?.home_slider || {};
  const stats = settings?.home_stats?.items?.length ? settings.home_stats.items : FALLBACK_STATS;
  const welcome = withDefaults('welcome', settings?.welcome);
  const about = settings?.home_about || {};
  const why = withDefaults('why_choose', settings?.why_choose);
  const schoolLifeHome = withDefaults('home_school_life', settings?.home_school_life);
  const cta = withDefaults('home_cta', settings?.home_cta);
  const whyItems = why.items?.length ? why.items : FALLBACK_WHY;
  const aboutValues = about.values?.length ? about.values : coreValues.length ? coreValues : FALLBACK_VALUES;

  const { data, loading, error, reload } = useAsyncData(async () => {
    const [programmesResponse, newsResponse, eventsResponse, galleryResponse, testimonialsResponse] = await Promise.all([
      api.get('/programmes'),
      api.get('/news', { params: { limit: 3 } }),
      api.get('/events', { params: { limit: 3, scope: 'upcoming' } }),
      api.get('/gallery', { params: { limit: 6 } }),
      api.get('/testimonials'),
    ]);
    return {
      programmes: programmesResponse.data.data.programmes || [],
      articles: newsResponse.data.data.articles || [],
      events: eventsResponse.data.data.events || [],
      images: galleryResponse.data.data.images || [],
      testimonials: testimonialsResponse.data.data.testimonials || [],
    };
  }, []);

  if (settingsLoading && settingsError === '' && !Object.keys(settings || {}).length) {
    return <PageLoader label="Opening the school gates…" />;
  }

  const pathways = (data?.programmes || []).slice(0, 3);

  return (
    <>
      <Seo path="/" />

      {/* Academic Pathways Hero Slider */}
      <HeroSlider heroSettings={hero} sliderSettings={slider} />

      {/* Verified School Facts Strip */}
      {stats.length > 0 ? (
        <section className="relative z-10 -mt-6 container-page sm:-mt-8">
          <dl className="grid grid-cols-2 divide-cream/10 overflow-hidden rounded-3xl border border-cream/20 bg-forest-950/90 shadow-lift backdrop-blur-md sm:grid-cols-4 sm:divide-x">
            {stats.map((stat) => (
              <div
                key={`${stat.label}-${stat.value}`}
                className="border-b border-cream/10 px-5 py-4 last:border-b-0 sm:border-b-0 sm:px-6 sm:py-5"
              >
                <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-cream/50">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-2xl text-cream sm:text-[1.7rem]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {error ? (
        <div className="container-page py-10">
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900/80 sm:flex-row sm:items-center sm:justify-between">
            <p>Some of the latest school content could not be loaded. The rest of the page is still available.</p>
            <button type="button" onClick={reload} className="btn-outline btn-sm shrink-0">
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {/* Welcome */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-forest-100/70 blur-3xl" aria-hidden="true" />
        <div className="container-page relative grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16">
          <Reveal className="relative">
            <div className="relative mx-auto max-w-md lg:mx-0">
              <div className="absolute -left-4 -top-4 h-full w-full rounded-[2rem_7rem_2rem_7rem] border border-gold-400/50" aria-hidden="true" />
              <SmartImage
                src={welcome.image_url || SITE_IMAGES.campusWalkway}
                alt={welcome.image_alt || 'Tropical High School community'}
                className="aspect-[4/5] rounded-[2rem_7rem_2rem_7rem] shadow-lift"
              />
              <div className="absolute -bottom-8 left-4 right-4 rounded-3xl border border-forest-900/10 bg-white/95 p-5 shadow-lift backdrop-blur sm:left-8 sm:right-auto sm:max-w-xs">
                <Quote className="h-5 w-5 text-gold-500" aria-hidden="true" />
                <p className="mt-2 font-display text-lg italic leading-7 text-forest-900">“{welcome.quote || profile.motto}”</p>
                <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-forest-900/45">
                  {welcome.signature || 'School Administration'}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="eyebrow">{welcome.eyebrow || 'A word from the school'}</p>
            <h2 className="mt-4 text-3xl leading-[1.1] sm:text-4xl lg:text-[2.9rem]">
              {welcome.heading || 'Welcome to Tropical High School, Idudi.'}
            </h2>
            <p className="mt-6 text-[1.02rem] leading-8 text-forest-900/70">
              {welcome.body ||
                'We are a school where learners are encouraged to explore their talents, learn relevant life skills and build a strong foundation for their future. Our community is committed to a safe, stimulating and exciting learning environment in which children feel inspired and confident that their ideas and opinions are valued.'}
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { icon: MapPin, text: `${profile.location || 'Idudi'}, ${profile.district || 'Bugweri District'}` },
                { icon: GraduationCap, text: profile.levels || 'O-Level (S1–S4) and A-Level (S5–S6)' },
                { icon: BookOpen, text: 'Science, arts and Uganda Vocational and Technical Assessment Board (UVTAB) learning' },
                { icon: ShieldCheck, text: `UNEB Centre No. ${profile.unebCentre || 'U3834'}` },
              ].map((item) => (
                <p key={item.text} className="flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-white/70 px-4 py-3 text-xs leading-5 text-forest-900/65">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                  {item.text}
                </p>
              ))}
            </div>
            <Link to="/about" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition hover:gap-3">
              Read our story
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Why choose */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow={why.eyebrow || 'Why Tropical High School'}
            title={why.heading || 'A school that prepares learners for what comes next.'}
            intro={
              why.intro ||
              'Our programmes combine academic work, practical skills, co-curricular activity and character formation. Each part is deliberate, and each part supports the other.'
            }
            action={
              <Link to="/academics" className="btn-outline btn-sm">
                Explore academics
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyItems.map((item, index) => (
              <Reveal key={`${item.title}-${index}`} delay={index * 0.05}>
                <article className="group h-full rounded-4xl border border-forest-900/10 bg-cream/60 p-6 transition duration-500 ease-editorial hover:-translate-y-1 hover:border-forest-700/20 hover:bg-white hover:shadow-soft sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <IconBadge name={item.icon} />
                    <span className="font-display text-2xl text-forest-900/15">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-5 text-xl leading-snug">{expandUvtab(item.title)}</h3>
                  <p className="mt-3 text-sm leading-7 text-forest-900/60">{expandUvtab(item.description)}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Academic pathways */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Academic pathways"
            title="Choose a pathway. Build a future."
            intro="From Senior One to Senior Six, and into practical vocational skills, learning at Tropical High School is designed to be broad, useful and personal."
            action={
              <Link to="/academics" className="btn-outline btn-sm">
                All programmes
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white">
                  <div className="skeleton aspect-[16/11]" />
                  <div className="p-6">
                    <div className="skeleton h-3 w-24 rounded-full" />
                    <div className="skeleton mt-4 h-6 w-4/5 rounded-full" />
                    <div className="skeleton mt-3 h-4 w-full rounded-full" />
                    <div className="skeleton mt-2 h-4 w-3/4 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : pathways.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pathways.map((programme, index) => (
                <Reveal key={programme.id} delay={index * 0.06}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft transition duration-500 ease-editorial hover:-translate-y-1 hover:shadow-lift">
                    <div className="relative overflow-hidden">
                      <SmartImage
                        src={getProgrammeImage(programme)}
                        alt={getProgrammeAlt(programme)}
                        className="aspect-[16/11] w-full"
                        imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-forest-950/80 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur">
                        {expandUvtab(programme.level)}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl leading-snug">{expandUvtab(programme.title)}</h3>
                      <p className="mt-3 text-sm leading-7 text-forest-900/60">{expandUvtab(programme.summary)}</p>
                      {programme.highlights?.length ? (
                        <ul className="mt-5 space-y-2">
                          {programme.highlights.slice(0, 3).map((highlight) => (
                            <li key={highlight} className="flex items-start gap-2 text-xs leading-5 text-forest-900/60">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" aria-hidden="true" />
                              {highlight}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <Link
                        to="/academics"
                        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 transition group-hover:gap-2.5 hover:text-forest-950"
                      >
                        Explore the programme
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-3xl border border-dashed border-forest-900/15 bg-white/50 p-8 text-center text-sm text-forest-900/50">
              Programme information will be published here shortly. Please contact the school office for the current academic
              offer.
            </p>
          )}
        </div>
      </section>

      {/* Values */}
      {aboutValues.length ? (
        <section className="relative overflow-hidden bg-forest-950 py-16 text-cream sm:py-20">
          <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-forest-700/30 blur-3xl" aria-hidden="true" />
          <div className="container-page relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="eyebrow eyebrow-light">What we stand for</p>
              <h2 className="mt-4 text-3xl text-cream sm:text-4xl">Character belongs beside achievement.</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-cream/55">
                Our values are not a poster on a wall. They shape how learners treat one another, how they speak, and how they
                take responsibility for their future.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {aboutValues.slice(0, 3).map((value, index) => (
                <Reveal key={value.title} delay={index * 0.08}>
                  <div className="h-full rounded-3xl border border-cream/10 bg-white/[0.04] p-5">
                    <span className="font-display text-3xl text-gold-300/60">{String(index + 1).padStart(2, '0')}</span>
                    <h3 className="mt-4 text-lg leading-snug text-cream">{value.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-cream/50">{value.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* School life */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="eyebrow">{schoolLifeHome.eyebrow || 'School life'}</p>
            <h2 className="mt-4 text-3xl leading-[1.1] sm:text-4xl lg:text-[2.8rem]">
              {schoolLifeHome.heading || 'Learning that reaches beyond the classroom.'}
            </h2>
            <p className="mt-6 text-[1.02rem] leading-8 text-forest-900/65">
              {schoolLifeHome.body ||
                settings?.school_life_page?.activities_body ||
                'Our school promotes a conducive environment for learners to explore valuable skills, not only through formal education but also through co-curricular activities, training and organised inter-house competitions.'}
            </p>
            <div className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {[
                'Music, dance & drama',
                'Debate & public speaking',
                'Poetry & news reading',
                'Football, netball & volleyball',
                'Chess & indoor games',
                'Inter-house competition',
              ].map((item) => (
                <p key={item} className="flex items-center gap-2.5 text-sm text-forest-900/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/school-life" className="btn-primary btn-sm">
                Discover school life
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/gallery" className="btn-outline btn-sm">
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                See the gallery
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="relative">
            <div className="grid grid-cols-2 gap-4">
              <SmartImage
                src={schoolLifeHome.image_primary || SITE_IMAGES.sportsHuddle}
                alt="Co-curricular and sports at Tropical High School"
                className="aspect-[3/4] rounded-[6rem_2rem_2rem_2rem] shadow-soft"
              />
              <div className="mt-10 grid gap-4">
                <SmartImage
                  src={schoolLifeHome.image_secondary || SITE_IMAGES.studentsAdminBlock}
                  alt="Students outside the Administration Block at Tropical High School"
                  className="aspect-square rounded-[2rem_2rem_6rem_2rem] shadow-soft"
                />
                <div className="rounded-3xl bg-forest-800 p-5 text-cream">
                  <Trophy className="h-5 w-5 text-gold-300" aria-hidden="true" />
                  <p className="mt-3 font-display text-2xl leading-tight">
                    {schoolLifeHome.card_title || 'A platform for every talent.'}
                  </p>
                  <p className="mt-2 text-[0.7rem] leading-5 text-cream/60">
                    {schoolLifeHome.card_note ||
                      'District and national participation in public speaking, debate and poetry.'}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* News & events */}
      {(loading || data?.articles?.length || data?.events?.length) ? (
        <section className="py-20 sm:py-28">
          <div className="container-page">
            <SectionHeading
              eyebrow="News & events"
              title="What is happening at Tropical High School."
              intro="Announcements, academic updates and key dates from the school community."
              action={
                <div className="flex gap-2">
                  <Link to="/news" className="btn-outline btn-sm">
                    All news
                  </Link>
                  <Link to="/events" className="btn-outline btn-sm">
                    Events
                  </Link>
                </div>
              }
            />

            {loading ? (
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white p-4">
                    <div className="skeleton aspect-[4/3] rounded-3xl" />
                    <div className="skeleton mt-5 h-4 w-24 rounded-full" />
                    <div className="skeleton mt-3 h-6 w-4/5 rounded-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className={cn('mt-12 grid gap-6', data?.events?.length ? 'lg:grid-cols-[1.6fr_0.9fr]' : '')}>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {(data?.articles || []).map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
                {data?.events?.length ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-forest-900/45">
                        Upcoming dates
                      </h3>
                      <CalendarDays className="h-4 w-4 text-forest-900/35" aria-hidden="true" />
                    </div>
                    {data.events.slice(0, 2).map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Testimonials — only real, published voices from the school */}
      {data?.testimonials?.length ? (
        <section className="bg-white py-20 sm:py-28">
          <div className="container-page">
            <SectionHeading
              eyebrow="In their words"
              title="Voices from the school community."
              align="center"
            />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.slice(0, 3).map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Gallery preview */}
      {data?.images?.length ? (
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="container-page">
            <SectionHeading
              eyebrow="Gallery"
              title="Life at Tropical High School."
              intro="A growing collection of photographs from the school."
              action={
                <Link to="/gallery" className="btn-outline btn-sm">
                  Open the gallery
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {data.images.slice(0, 6).map((image, index) => (
                <Reveal
                  key={image.id}
                  delay={index * 0.04}
                  className={cn(index === 0 && 'col-span-2 row-span-2', index === 3 && 'lg:col-span-2')}
                >
                  <Link
                    to="/gallery"
                    className="group relative block h-full overflow-hidden rounded-2xl bg-forest-100"
                    aria-label={`View gallery: ${image.title}`}
                  >
                    <SmartImage
                      src={image.url}
                      alt={image.altText || image.title}
                      className={cn('h-full w-full', index === 0 ? 'aspect-square' : 'aspect-[4/3]')}
                      imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.05]"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent opacity-70 transition group-hover:opacity-90" aria-hidden="true" />
                    <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-[0.68rem] font-medium leading-5 text-cream/90 opacity-0 transition group-hover:opacity-100">
                      {image.title}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-forest-900 text-cream">
        <SmartImage
          src={cta.image_url || SITE_IMAGES.olevelGirlsWalk}
          alt="Tropical High School students"
          className="absolute inset-0 h-full w-full"
          imgClassName="object-cover"
        />
        <div className="absolute inset-0 bg-forest-950/85" aria-hidden="true" />
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
        <div className="container-page relative grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <Reveal>
            <p className="eyebrow eyebrow-light">{cta.eyebrow || 'Admissions'}</p>
            <h2 className="mt-4 max-w-2xl text-3xl leading-[1.1] text-cream sm:text-4xl lg:text-[2.9rem]">
              {cta.heading || 'Begin your journey with Tropical High School.'}
            </h2>
            <p className="mt-4 max-w-2xl text-[1.02rem] leading-8 text-cream/60">
              {cta.body ||
                'We welcome boys and girls into O-Level and A-Level, in both our day and boarding sections. Send an online admission enquiry and the school office can guide you through the next steps.'}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link to={cta.primary_link || '/admissions'} className="btn-gold w-full">
              {cta.primary_label || 'Make an admission enquiry'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to={cta.secondary_link || '/contact'} className="btn-ghost-light w-full">
              {cta.secondary_label || 'Talk to the school'}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-2 text-center text-[0.65rem] leading-5 text-cream/35 lg:text-left">
              Enquiries are reviewed by the school office. No deadline should be assumed from this website.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
