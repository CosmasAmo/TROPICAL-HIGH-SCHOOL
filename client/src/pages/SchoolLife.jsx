import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  Goal,
  Grid3X3,
  Images,
  Mic2,
  Music2,
  Sparkles,
  Trophy,
  Users,
  Volleyball,
} from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import GalleryLightbox from '../components/public/GalleryLightbox';
import { useSettings } from '../contexts/SettingsContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { api } from '../lib/api';
import { SITE_IMAGES } from '../lib/siteImages';
import { withDefaults } from '../lib/pageDefaults';

const ACTIVITIES = [
  {
    icon: Music2,
    title: 'Music, dance & drama',
    description: 'Learners rehearse and perform together, building confidence, teamwork and stagecraft.',
  },
  {
    icon: Mic2,
    title: 'Debate & public speaking',
    description: 'Structured debate and public speaking give learners a platform to think, argue and speak clearly.',
  },
  {
    icon: Sparkles,
    title: 'Poetry & news reading',
    description: 'Poetry, news reading and tongue-twisting help learners use language with precision and imagination.',
  },
  {
    icon: Users,
    title: 'Inter-house competition',
    description: 'Organised inter-house competitions give every learner a team to belong to and a reason to participate.',
  },
];

const SPORTS = [
  {
    icon: Goal,
    title: 'Football',
    description: 'Team sport that builds fitness, discipline and the habit of working for something larger than oneself.',
  },
  {
    icon: CircleDot,
    title: 'Netball',
    description: 'A fast, tactical game that develops coordination, communication and composure under pressure.',
  },
  {
    icon: Volleyball,
    title: 'Volleyball',
    description: 'Quick reactions, teamwork and encouragement — every point depends on the player beside you.',
  },
  {
    icon: Grid3X3,
    title: 'Chess',
    description: 'Quiet concentration, planning and patience. Chess rewards the learner who thinks ahead.',
  },
];

export default function SchoolLife() {
  const { settings, coreValues } = useSettings();
  const page = withDefaults('school_life_page', settings?.school_life_page);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const { data: galleryData } = useAsyncData(async () => {
    const { data: response } = await api.get('/gallery', { params: { limit: 8 } });
    return response.data.images || [];
  }, []);
  const images = galleryData || [];

  return (
    <>
      <Seo
        title="School Life — Activities, Sport and Talent"
        description="School life at Tropical High School, Idudi: music, dance and drama, debate, public speaking, poetry, news reading, football, netball, volleyball, chess and inter-house competition."
        path="/school-life"
        image={SITE_IMAGES.sportsCelebration}
      />

      <PageHero
        eyebrow={page.eyebrow || 'School life'}
        title={page.heading || 'Learning that reaches beyond the classroom.'}
        intro={
          page.intro ||
          'At Tropical High School, the school day is only part of the story. Co-curricular activities, sport, competition and shared school traditions help learners discover what they are capable of.'
        }
        imageUrl={page.hero_image || SITE_IMAGES.sportsCelebration}
        imageAlt="Students and staff at Tropical High School celebrating sports achievements"
        breadcrumbs={[{ label: 'School life' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#activities" className="btn-gold">
            Explore activities
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/gallery" className="btn-ghost-light">
            See the gallery
            <Images className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      {/* Activities */}
      <section id="activities" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <Reveal className="relative">
            <div className="grid grid-cols-2 gap-4">
              <SmartImage
                src={page.activities_image_1 || SITE_IMAGES.sportsHuddle}
                alt="Tropical High School sports team huddle"
                className="aspect-[3/4] rounded-[6rem_2rem_2rem_2rem] shadow-soft"
              />
              <div className="mt-10 grid gap-4">
                <SmartImage
                  src={page.activities_image_2 || SITE_IMAGES.studentLeadersFlagpole}
                  alt="Student leaders and clubs at Tropical High School flagpole"
                  className="aspect-square rounded-[2rem_2rem_6rem_2rem] shadow-soft"
                />
                <div className="rounded-3xl bg-gold-50 p-5">
                  <Mic2 className="h-5 w-5 text-gold-600" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg leading-snug text-forest-950">
                    A platform to speak, perform and lead.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <SectionHeading
              eyebrow={page.activities_heading || 'Co-curricular activities'}
              title="Skills that formal lessons alone cannot teach."
              intro={
                page.activities_body ||
                'Our school plays a vital role in promoting a conducive environment for learners to explore valuable skills, not only through formal education but also through co-curricular activities.'
              }
            />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {ACTIVITIES.map((activity) => (
                <div key={activity.title} className="rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-700">
                    <activity.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-sans text-sm font-semibold text-forest-950">{activity.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-forest-900/60">{activity.description}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sport */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow={page.sports_heading || 'Sport and games'}
            title="Teamwork, discipline and confidence."
            intro={
              page.sports_body ||
              'Learners take part in a variety of sports, including football, netball, volleyball and chess. Sport is part of how we build teamwork, discipline and confidence.'
            }
            action={
              <Link to="/facilities" className="btn-outline btn-sm">
                Our facilities
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SPORTS.map((sport, index) => (
              <Reveal key={sport.title} delay={index * 0.05}>
                <article className="group h-full rounded-4xl border border-forest-900/10 bg-cream/60 p-6 transition duration-500 ease-editorial hover:-translate-y-1 hover:bg-white hover:shadow-soft">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-800 text-cream transition group-hover:bg-forest-900">
                      <sport.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-2xl text-forest-900/15">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-5 text-xl">{sport.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-forest-900/60">{sport.description}</p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Tropical High School Sports Showcase Strip */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="overflow-hidden rounded-3xl border border-forest-900/10 shadow-soft">
              <SmartImage
                src={page.sports_image_1 || SITE_IMAGES.sportsLineup}
                alt="Tropical High School football team lineup"
                className="aspect-[16/10] w-full"
                imgClassName="transition duration-700 ease-editorial hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-3xl border border-forest-900/10 shadow-soft">
              <SmartImage
                src={page.sports_image_2 || SITE_IMAGES.sportsNetballMatch}
                alt="Tropical High School girls netball and sports match on campus grounds"
                className="aspect-[16/10] w-full"
                imgClassName="transition duration-700 ease-editorial hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-3xl border border-forest-900/10 shadow-soft">
              <SmartImage
                src={page.sports_image_3 || SITE_IMAGES.sportsGirlsTeam}
                alt="Tropical High School girls sports team with coaches on campus"
                className="aspect-[16/10] w-full"
                imgClassName="transition duration-700 ease-editorial hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-3xl border border-forest-900/10 shadow-soft">
              <SmartImage
                src={page.sports_image_4 || SITE_IMAGES.sportsBall}
                alt="Tropical High School sports ball raising celebration"
                className="aspect-[16/10] w-full"
                imgClassName="transition duration-700 ease-editorial hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievement */}
      <section className="relative overflow-hidden bg-forest-950 py-16 text-cream sm:py-20">
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-forest-700/30 blur-3xl" aria-hidden="true" />
        <div className="container-page relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <Reveal>
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
              <Trophy className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-3xl leading-tight text-cream sm:text-4xl">
              {page.achievement_heading || 'Competition and achievement'}
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="font-display text-xl leading-[1.6] text-cream/80 sm:text-2xl">
              {page.achievement_body ||
                'Our learners have won a variety of trophies in public speaking, debate and poetry at both district and national level. These achievements have helped to make Tropical High School, Idudi, a model institution in the region.'}
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.16em] text-cream/40">Public speaking · Debate · Poetry</p>
          </Reveal>
        </div>
      </section>

      {/* Development */}
      <section className="py-16 sm:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="eyebrow">{page.development_heading || 'Student development'}</p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">More than a set of results.</h2>
            <RichText
              className="mt-6"
              text={
                page.development_body ||
                'We want every learner to leave us with more than a set of results. Our environment is designed to help students explore their talents, learn relevant life skills and build a strong foundation for their future.'
              }
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary btn-sm">
                Our values and mission
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="btn-outline btn-sm">
                Admission enquiries
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
              <p className="eyebrow">What learners develop</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { title: 'Confidence', note: 'Through performance, debate and public speaking.' },
                  { title: 'Teamwork', note: 'Through sport, houses and shared school activities.' },
                  { title: 'Discipline', note: 'Through practice, routine and responsibility.' },
                  { title: 'Self-reliance', note: 'Through practical skills and independent study.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-forest-900/10 bg-cream/60 px-4 py-3">
                    <p className="text-sm font-semibold text-forest-950">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-forest-900/55">{item.note}</p>
                  </div>
                ))}
              </div>
              {coreValues.length ? (
                <div className="mt-6 border-t border-forest-900/10 pt-5">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-forest-900/40">
                    Our values
                  </p>
                  <p className="mt-2 text-sm leading-7 text-forest-900/65">
                    {coreValues.map((value) => value.title).join(' · ')}
                  </p>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gallery preview */}
      {images.length ? (
        <section className="bg-white py-16 sm:py-24">
          <div className="container-page">
            <SectionHeading
              eyebrow={page.gallery_heading || 'Moments from school life'}
              title="A window into the school day."
              intro="Photographs supplied by Tropical High School. Open any image to view it in full screen."
              action={
                <Link to="/gallery" className="btn-outline btn-sm">
                  Open the full gallery
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image, index) => (
                <Reveal key={image.id} delay={index * 0.03}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-forest-100 focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label={`View photograph: ${image.title}`}
                  >
                    <SmartImage
                      src={image.url}
                      alt={image.altText || image.title}
                      className="aspect-[4/3] w-full"
                      imgClassName="transition duration-700 ease-editorial group-hover:scale-[1.05]"
                    />
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent opacity-60 transition group-hover:opacity-90"
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-left text-[0.68rem] font-medium leading-5 text-cream/90">
                      {image.title}
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <GalleryLightbox
        images={images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />

      {/* CTA */}
      <section className="pb-20 sm:pb-28">
        <div className="container-page">
          <div className="rounded-4xl border border-gold-400/30 bg-gold-50/50 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="mx-auto max-w-2xl text-3xl leading-tight sm:text-4xl">Come and be part of the school.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-forest-900/60">
              Every learner has something to offer. Talk to the school office about joining Tropical High School, or arrange a
              visit to see the school for yourself.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/admissions" className="btn-primary btn-sm">
                Admission enquiries
              </Link>
              <Link to="/contact" className="btn-outline btn-sm">
                Contact the school
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
