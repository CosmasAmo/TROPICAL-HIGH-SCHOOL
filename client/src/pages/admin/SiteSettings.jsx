import { Helmet } from 'react-helmet-async';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import SettingsForm from '../../components/admin/SettingsForm';

const SETTINGS_SECTIONS = [
  {
    key: 'site_identity',
    label: 'School identity & branding',
    keys: ['site_identity'],
  },
  {
    key: 'contact_details',
    label: 'Contact channels, phones & physical address',
    keys: ['contact_details'],
  },
  {
    key: 'social_links',
    label: 'Social media links',
    keys: ['social_links'],
  },
  {
    key: 'footer',
    label: 'Website footer copy',
    keys: ['footer'],
  },
  {
    key: 'seo_defaults',
    label: 'Default SEO & search preview metadata',
    keys: ['seo_defaults'],
  },
];

export default function SiteSettings() {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>Site Settings | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Configuration"
        title="Website settings"
        description="Global branding, telephone contacts, physical addresses, official social links and SEO defaults."
      />

      <SettingsForm
        sections={SETTINGS_SECTIONS}
        note="Changes made here propagate immediately to the entire public website, navigation header and footer."
      />
    </div>
  );
}
