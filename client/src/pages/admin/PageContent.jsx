import { Helmet } from 'react-helmet-async';
import { ArrowRight, ExternalLink, Layers } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import SettingsForm from '../../components/admin/SettingsForm';
import { SETTINGS_GROUPS } from '../../lib/contentFields';
import { cn } from '../../lib/utils';

const WEBSITE_PAGES = [
  {
    id: 'home',
    label: 'Home Page',
    liveUrl: '/',
    description: 'Edit every slide on the homepage hero slider (photos, headlines, buttons), welcome message, why choose THS, school life preview, and admissions banner.',
    sections: SETTINGS_GROUPS.homepage.map((item) => ({
      key: item.key,
      label: item.label,
      description: item.description,
      keys: [item.key],
    })),
    relatedLinks: [
      { label: 'Programmes shown on Home', to: '/admin/programmes' },
      { label: 'Testimonials', to: '/admin/testimonials' },
    ],
  },
  {
    id: 'about',
    label: 'About Us',
    liveUrl: '/about',
    description: 'Edit the hero banner photo, school story photo & text, Christian foundation box, teaching photo, and page headings.',
    sections: [
      {
        key: 'about_page',
        label: 'About Us — Photos, Headlines & Christian Foundation',
        description: 'Every image and text block displayed on the About Us page.',
        keys: ['about_page'],
      },
    ],
    relatedLinks: [
      { label: 'Edit History, Vision, Mission, Motto & Values', to: '/admin/profile' },
    ],
  },
  {
    id: 'academics',
    label: 'Academics',
    liveUrl: '/academics',
    description: 'Edit the hero photo, science lab photo, UNEB Best Performers photos (UACE & UCE), how learners join, and all subjects taught at every level.',
    sections: [
      {
        key: 'academics_page',
        label: 'Academics — Photos, UNEB Results, Pathways & Subjects',
        description: 'Update performance boards, subject lists, A-Level combinations, and photos directly.',
        keys: ['academics_page'],
      },
    ],
    relatedLinks: [
      { label: 'Edit Academic Programmes & Departments', to: '/admin/programmes' },
    ],
  },
  {
    id: 'admissions',
    label: 'Admissions',
    liveUrl: '/admissions',
    description: 'Edit the hero banner photo, School Fees Structure table, bursary notes, campus visit photo, and section headings.',
    sections: [
      {
        key: 'admissions_page',
        label: 'Admissions — Photos, School Fees Table & Headings',
        description: 'Add or update termly fees for any class and change page photos.',
        keys: ['admissions_page'],
      },
    ],
    relatedLinks: [
      { label: 'Edit Requirements, Procedure & FAQs', to: '/admin/admissions' },
      { label: 'View Admission Enquiries', to: '/admin/enquiries?tab=admission' },
    ],
  },
  {
    id: 'school-life',
    label: 'School Life',
    liveUrl: '/school-life',
    description: 'Edit the hero photo, co-curricular photos & text, the 4 sports showcase photos, achievements, and student development sections.',
    sections: [
      {
        key: 'school_life_page',
        label: 'School Life — Photos, Sports Showcase & Co-curricular Copy',
        description: 'Swap any photo or paragraph across the School Life page.',
        keys: ['school_life_page'],
      },
    ],
    relatedLinks: [
      { label: 'Manage Gallery Photos', to: '/admin/gallery' },
    ],
  },
  {
    id: 'facilities',
    label: 'Facilities',
    liveUrl: '/facilities',
    description: 'Edit the Facilities hero banner photo, Learning Environment photo, and page copy.',
    sections: [
      {
        key: 'facilities_page',
        label: 'Facilities — Hero Photo & Page Copy',
        keys: ['facilities_page'],
      },
    ],
    relatedLinks: [
      { label: 'Edit Individual Facility Cards & Photos', to: '/admin/facilities' },
    ],
  },
  {
    id: 'news',
    label: 'News',
    liveUrl: '/news',
    description: 'Edit the News page top banner photo, headline, and introduction.',
    sections: [
      {
        key: 'news_page',
        label: 'News Page — Banner Photo & Intro',
        keys: ['news_page'],
      },
    ],
    relatedLinks: [
      { label: 'Write or Edit News Stories', to: '/admin/news' },
    ],
  },
  {
    id: 'events',
    label: 'Events',
    liveUrl: '/events',
    description: 'Edit the Events page top banner photo, headline, and introduction.',
    sections: [
      {
        key: 'events_page',
        label: 'Events Page — Banner Photo & Intro',
        keys: ['events_page'],
      },
    ],
    relatedLinks: [
      { label: 'Add or Edit School Events', to: '/admin/events' },
    ],
  },
  {
    id: 'gallery',
    label: 'Gallery',
    liveUrl: '/gallery',
    description: 'Edit the Gallery page top banner photo, headline, introduction, and photo credit note.',
    sections: [
      {
        key: 'gallery_page',
        label: 'Gallery Page — Banner Photo & Intro',
        keys: ['gallery_page'],
      },
    ],
    relatedLinks: [
      { label: 'Upload or Organize Gallery Photos', to: '/admin/gallery' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact Us',
    liveUrl: '/contact',
    description: 'Edit the Contact Us banner photo, headings, visiting instructions, plus official phone numbers, email, and social links.',
    sections: [
      {
        key: 'contact_page',
        label: 'Contact Page — Banner Photo & Page Copy',
        keys: ['contact_page'],
      },
      {
        key: 'contact_details',
        label: 'Official Phone Numbers, Email, Address & Office Hours',
        description: 'Updates both the Contact Us page and the website Footer automatically.',
        keys: ['contact_details'],
      },
      {
        key: 'social_links',
        label: 'Official Social Media Channels (TikTok, YouTube, etc.)',
        description: 'Updates social links across the Contact Us page and Footer.',
        keys: ['social_links'],
      },
    ],
    relatedLinks: [
      { label: 'View Contact Enquiries', to: '/admin/enquiries?tab=contact' },
    ],
  },
];

export default function PageContent({ initialPage = null }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('page') || initialPage || WEBSITE_PAGES[0].id;
  const activePage = WEBSITE_PAGES.find((p) => p.id === requested) || WEBSITE_PAGES[0];

  const selectPage = (id) => {
    setSearchParams(id === 'home' ? {} : { page: id }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Edit Website Pages | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Website Editor"
        title="Edit website pages & photos"
        description="Pick any page below to change its photos, slider slides, headings, fees, subjects, or text. Changes go live as soon as you click Save."
        actions={
          <Link
            to={activePage.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary btn-sm inline-flex items-center gap-1.5"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            View live {activePage.label}
          </Link>
        }
      />

      {/* Direct Page Selector */}
      <div className="rounded-2xl border border-forest-900/10 bg-white p-3 shadow-sm">
        <p className="mb-2.5 flex items-center gap-1.5 px-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/45">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Choose a page to edit
        </p>
        <div className="flex flex-wrap gap-1.5">
          {WEBSITE_PAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPage(item.id)}
              className={cn(
                'rounded-xl px-3.5 py-2 text-xs font-semibold tracking-wide transition',
                activePage.id === item.id
                  ? 'bg-forest-900 text-cream shadow-sm'
                  : 'bg-forest-50 text-forest-900/75 hover:bg-forest-100 hover:text-forest-950',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Page Context & Direct Shortcuts */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gold-400/35 bg-gold-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-forest-950">Editing: {activePage.label}</p>
          <p className="mt-0.5 text-xs leading-5 text-forest-900/65">{activePage.description}</p>
        </div>
        {activePage.relatedLinks?.length ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            {activePage.relatedLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex items-center gap-1.5 rounded-xl border border-forest-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-forest-50"
              >
                {link.label}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <div key={activePage.id}>
        <SettingsForm sections={activePage.sections} />
      </div>
    </div>
  );
}
