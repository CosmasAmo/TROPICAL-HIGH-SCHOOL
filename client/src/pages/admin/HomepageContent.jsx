import { Helmet } from 'react-helmet-async';
import { ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import SettingsForm from '../../components/admin/SettingsForm';
import { SETTINGS_GROUPS } from '../../lib/contentFields';

export default function HomepageContent() {
  const sections = SETTINGS_GROUPS.homepage.map((item) => ({
    key: item.key,
    label: item.label,
    keys: [item.key],
  }));

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Homepage Content | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Content Management"
        title="Homepage content & blocks"
        description="Update the hero banner, fact strip, welcome remarks, why choose THS and admissions call to action."
        actions={
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="btn-outline btn-sm inline-flex items-center gap-1.5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View live homepage
          </Link>
        }
      />

      <SettingsForm
        sections={sections}
        note="Every section updates the live website homepage immediately upon saving."
      />
    </div>
  );
}
