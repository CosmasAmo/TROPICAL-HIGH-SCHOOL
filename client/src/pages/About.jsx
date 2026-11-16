import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Flag, GraduationCap, Landmark, MapPin, ShieldCheck, Sparkles, Users } from 'lucide-react';
import Seo from '../components/common/Seo';
import PageHero from '../components/common/PageHero';
import Reveal from '../components/common/Reveal';
import RichText from '../components/common/RichText';
import SectionHeading from '../components/common/SectionHeading';
import SmartImage from '../components/common/SmartImage';
import IconBadge from '../components/public/IconBadge';
import { useSettings } from '../contexts/SettingsContext';

export default function About() {
  const { profile, coreValues, settings } = useSettings();
  const page = settings?.about_page || {};

  const facts = [
    { icon: Flag, label: 'Founded', value: profile.foundedYear || '2016' },
    { icon: Users, label: 'Founders', value: profile.founders || 'Mr. Kato Moses and Mr. Kisame Moses' },
    { icon: GraduationCap, label: 'Levels', value: profile.levels || 'O-Level (S1–S4) and A-Level (S5–S6)' },
    { icon: MapPin, label: 'Location', value: `${profile.location || 'Idudi'}, ${profile.district || 'Bugweri District'}` },
    { icon: ShieldCheck, label: 'UNEB centre', value: profile.unebCentre || 'U3834' },
    { icon: Landmark, label: 'Regulated by', value: profile.regulator || 'Ministry of Education and Sports (MOES)' },
  ];

  return (
    <>
      <Seo
        title="About Our School"
        description="Learn about Tropical High School, Idudi: founded in 2016 by Mr. Kato Moses and Mr. Kisame Moses, a mixed day and boarding secondary school in Bugweri District offering O-Level, A-Level and UVTAB vocational programmes."
        path="/about"
        image="/uploads/school/campus-walkway.webp"
      />

      <PageHero
        eyebrow={page.eyebrow || 'About the school'}
        title={page.heading || 'A school with a clear purpose and a strong sense of community.'}
        intro={
          page.intro ||
          'Tropical High School has carved a niche for itself among the best secondary schools in Uganda. From its beginning in 2016, the school has held to a simple conviction: academic success and good character belong together.'
        }
        imageUrl="/uploads/school/campus-walkway.webp"
        imageAlt="Tropical High School campus in Idudi, Bugweri District"
        breadcrumbs={[{ label: 'About' }]}
      />

      {/* Story and facts */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">{page.story_heading || 'Our story'}</p>
            <h2 className="mt-4 text-3xl leading-[1.12] sm:text-4xl">From a clear conviction, a school grew.</h2>
            <RichText text={profile.history} className="mt-7" />
            {page.history_note ? <p className="mt-6 text-sm leading-7 text-forest-900/55">{page.history_note}</p> : null}
            <div className="mt-8 flex items-center gap-4 rounded-3xl border border-gold-400/30 bg-gold-50/40 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest-800 text-cream">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm leading-7 text-forest-900/70">
                <span className="font-semibold text-forest-950">Our motto:</span> “{profile.motto || 'In God We Trust'}.”
                <span className="mx-1.5 text-forest-900/25">|</span>
                {profile.tagline || 'Where dreams are made real'}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="overflow-hidden rounded-4xl border border-forest-900/10 bg-white shadow-soft">
              <SmartImage
                src="/uploads/school/olevel-lineup.webp"
                alt="Tropical High School student community in Idudi"
                className="aspect-[5/4] w-full"
              />
              <dl className="divide-y divide-forest-900/5">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-start gap-4 px-5 py-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                      <fact.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-forest-900/40">{fact.label}</dt>
                      <dd className="mt-1 text-sm font-medium leading-6 text-forest-950">{fact.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vision and mission */}
      <section className="bg-forest-950 py-16 text-cream sm:py-20">
        <div className="container-page grid gap-5 md:grid-cols-2">
          <Reveal>
            <article className="relative h-full overflow-hidden rounded-4xl border border-cream/10 bg-white/[0.045] p-7 sm:p-9">
              <span className="font-display text-6xl leading-none text-gold-300/25">01</span>
              <h2 className="mt-2 text-2xl text-cream">Our vision</h2>
              <p className="mt-4 font-display text-2xl leading-[1.45] text-cream/85 sm:text-[1.7rem]">
                {profile.vision || 'To become a model school in the region.'}
              </p>
            </article>
          </Reveal>
          <Reveal delay={0.08}>
            <article className="relative h-full overflow-hidden rounded-4xl border border-gold-400/25 bg-gold-400/10 p-7 sm:p-9">
              <span className="font-display text-6xl leading-none text-gold-300/25">02</span>
              <h2 className="mt-2 text-2xl text-cream">Our mission</h2>
              <p className="mt-4 font-display text-2xl leading-[1.45] text-cream/85 sm:text-[1.7rem]">
                {profile.mission ||
                  'To produce a morally upright, academically sound, God-fearing and self-reliant global citizen.'}
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      {coreValues.length ? (
        <section className="bg-white py-20 sm:py-28">
          <div className="container-page">
            <SectionHeading
              eyebrow="Our values"
              title="The character we seek to build."
              intro="Our values shape the daily life of the school: how learners treat one another, how they speak, and how they take responsibility for their future."
              align="center"
            />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {coreValues.map((value, index) => (
                <Reveal key={value.id} delay={index * 0.06}>
                  <article className="h-full rounded-4xl border border-forest-900/10 bg-cream/60 p-7 text-center">
                    <div className="mx-auto w-fit">
                      <IconBadge name={value.icon} className="h-14 w-14" />
                    </div>
                    <h3 className="mt-5 text-xl leading-snug">{value.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-forest-900/60">{value.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Objectives */}
      {profile.objectives?.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-page">
            <SectionHeading
              eyebrow="Our objectives"
              title={page.objectives_heading || 'What we set out to achieve'}
              intro="These commitments guide the decisions we make for learners, staff and the wider school community."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {profile.objectives.map((objective, index) => (
                <Reveal key={objective} delay={index * 0.04}>
                  <div className="flex gap-4 rounded-3xl border border-forest-900/10 bg-white p-5 shadow-soft sm:p-6">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest-800 font-display text-sm text-cream">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm leading-7 text-forest-900/70">{objective}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Teaching and learning */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <Reveal className="relative">
            <SmartImage
              src="/uploads/school/classroom-study.webp"
              alt="Students learning at Tropical High School"
              className="aspect-[4/5] rounded-[7rem_2rem_2rem_2rem] shadow-lift"
            />
            <div className="absolute -bottom-6 -right-3 max-w-[15rem] rounded-3xl border border-forest-900/10 bg-cream p-5 shadow-lift sm:-right-6">
              <Sparkles className="h-5 w-5 text-gold-500" aria-hidden="true" />
              <p className="mt-2 font-display text-lg leading-snug text-forest-900">
                Student-centred. Practical. Purposeful.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">{page.philosophy_heading || 'How we teach'}</p>
            <h2 className="mt-4 text-3xl leading-[1.12] sm:text-4xl">Theory and practice, held together.</h2>
            <RichText text={profile.philosophy} className="mt-7" />
            <Link to="/academics" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition hover:gap-3">
              Explore our academic programme
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 sm:py-24">
        <div className="container-page">
          <div className="overflow-hidden rounded-4xl border border-forest-900/10 bg-forest-900 text-cream">
            <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-12">
              <div>
                <p className="eyebrow eyebrow-light">{page.leadership_heading || 'Leadership and administration'}</p>
                <h2 className="mt-4 text-3xl text-cream">A school led from its campus in Idudi.</h2>
              </div>
              <div>
                <p className="text-sm leading-7 text-cream/65">
                  {profile.leadershipNote ||
                    'Tropical High School is led from its campus in Idudi, Bugweri District. For matters concerning admissions, academics or school administration, please contact the school office.'}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/contact" className="btn-gold btn-sm">
                    Contact the school
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link to="/admissions" className="btn-ghost-light btn-sm">
                    Admissions
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 sm:pb-28">
        <div className="container-page">
          <div className="rounded-4xl border border-gold-400/30 bg-gold-50/50 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="mx-auto max-w-2xl text-3xl leading-tight sm:text-4xl">
              {page.cta_heading || 'Come and see the school for yourself.'}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-forest-900/60">
              {page.cta_body ||
                'Arrange a visit to our campus in Idudi, Bugweri District, or speak to the school office about admissions.'}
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
