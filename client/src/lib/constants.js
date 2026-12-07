export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'School Life', to: '/school-life' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'News & Events', to: '/news' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

export const SOCIAL_FIELDS = [
  { key: 'facebook_url', label: 'Facebook', icon: 'Facebook' },
  { key: 'instagram_url', label: 'Instagram', icon: 'Instagram' },
  { key: 'x_url', label: 'X (Twitter)', icon: 'Twitter' },
  { key: 'youtube_url', label: 'YouTube', icon: 'Youtube' },
  { key: 'tiktok_url', label: 'TikTok', icon: 'Music2' },
  { key: 'linkedin_url', label: 'LinkedIn', icon: 'Linkedin' },
];

export const CONTACT_STATUS = {
  new: { label: 'New', tone: 'bg-blue-50 text-blue-700 border-blue-200' },
  contacted: { label: 'Contacted', tone: 'bg-amber-50 text-amber-700 border-amber-200' },
  in_progress: { label: 'In progress', tone: 'bg-violet-50 text-violet-700 border-violet-200' },
  resolved: { label: 'Resolved', tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed: { label: 'Closed', tone: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const ADMISSION_STATUS = {
  new: { label: 'New', tone: 'bg-blue-50 text-blue-700 border-blue-200' },
  contacted: { label: 'Contacted', tone: 'bg-amber-50 text-amber-700 border-amber-200' },
  application_sent: { label: 'Application sent', tone: 'bg-violet-50 text-violet-700 border-violet-200' },
  enrolled: { label: 'Enrolled', tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed: { label: 'Closed', tone: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const CLASS_LEVELS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

export const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: 'LayoutDashboard', end: true },
  { label: 'Edit Website Pages', to: '/admin/pages', icon: 'FileText', manager: true },
  { label: 'Home Slider & Blocks', to: '/admin/homepage', icon: 'Home', manager: true },
  { label: 'School Profile', to: '/admin/profile', icon: 'School', manager: true },
  { label: 'Programmes', to: '/admin/programmes', icon: 'GraduationCap', manager: true },
  { label: 'Admissions & FAQs', to: '/admin/admissions', icon: 'ClipboardList', manager: true },
  { label: 'News', to: '/admin/news', icon: 'Newspaper' },
  { label: 'Events', to: '/admin/events', icon: 'CalendarDays' },
  { label: 'Gallery', to: '/admin/gallery', icon: 'Images' },
  { label: 'Media Library', to: '/admin/media', icon: 'FolderOpen' },
  { label: 'Facilities', to: '/admin/facilities', icon: 'Building2', manager: true },
  { label: 'Testimonials', to: '/admin/testimonials', icon: 'Quote', manager: true },
  { label: 'Enquiries', to: '/admin/enquiries', icon: 'Inbox' },
  { label: 'Site Settings', to: '/admin/settings', icon: 'Settings', manager: true },
  { label: 'Administrators', to: '/admin/users', icon: 'Users', superAdmin: true },
  { label: 'Activity Log', to: '/admin/activity', icon: 'History' },
  { label: 'My Account', to: '/admin/account', icon: 'UserCog' },
];

export const ROLE_LABELS = {
  super_admin: 'Super administrator',
  admin: 'Administrator',
  editor: 'Editor',
};

export const ICON_OPTIONS = [
  'Award',
  'BedDouble',
  'BookOpen',
  'Building2',
  'Bus',
  'FlaskConical',
  'GraduationCap',
  'Hammer',
  'HeartHandshake',
  'Lamp',
  'Library',
  'Lightbulb',
  'MapPin',
  'Monitor',
  'School',
  'ShieldCheck',
  'Sparkles',
  'Trophy',
  'Utensils',
  'Wifi',
];

export const CONTACT_SUBJECTS = [
  'Admission enquiry',
  'Academic information',
  'School fees and bursaries',
  'Boarding information',
  'General enquiry',
  'Partnership or visit',
];

export const HEAR_ABOUT_OPTIONS = [
  'A friend or family member',
  'A current or former student',
  'The school website',
  'Social media',
  'A school visit or event',
  'Radio or newspaper',
  'Other',
];

export const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export const UPLOAD_FOLDERS = [
  { value: 'school', label: 'School' },
  { value: 'news', label: 'News' },
  { value: 'gallery', label: 'Gallery' },
  { value: 'facilities', label: 'Facilities' },
  { value: 'programmes', label: 'Programmes' },
  { value: 'brand', label: 'Brand' },
];
