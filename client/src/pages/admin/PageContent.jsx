import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ExternalLink, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import SettingsForm from '../../components/admin/SettingsForm';
import { SETTINGS_GROUPS } from '../../lib/contentFields';
import { cn } from '../../lib/utils';

const PAGE_LINKS = {
  about_page: '/about',
  academics_page: '/academics',
  admissions_page: '/admissions',
  school_life_page: '/school-life',
  facilities_page: '/facilities',
  gallery_page: '/gallery',
  news_page: '/news',
  contact_page: '/contact',
};

export default function PageContent() {
  const [activeTab, setActiveTab] = useState(SETTINGS_GROUPS.pages[0].key);

  const activeGroup = SETTINGS_GROUPS.pages.find((p) => p.key === activeTab) || SETTINGS_GROUPS.pages[0];
  const liveUrl = PAGE_LINKS[activeTab] || '/';

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Page Copy | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Content Management"
        title="Page headlines & copy"
        description="Headlines, intros, callouts and explanatory copy for the public pages."
        actions={
          <Link
            to={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline btn-sm inline-flex items-center gap-1.5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View live page
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-forest-900/10 pb-3">
        {SETTINGS_GROUPS.pages.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveTab(item.key)}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs font-semibold tracking-wide transition',
              activeTab === item.key
                ? 'bg-forest-900 text-cream shadow-sm'
                : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div key={activeTab}>
        <SettingsForm
          keys={[activeTab]}
          note={`Editing text and headings for ${activeGroup.label}.`}
        />
      </div>
    </div>
  );
}
