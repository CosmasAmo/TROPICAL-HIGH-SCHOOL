import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  Images,
  Inbox,
  Newspaper,
  Plus,
  Quote,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { AdminPageHeader, AdminStatCard, HelpNote } from '../../components/admin/AdminUI';
import { ErrorState } from '../../components/common/Loading';
import { useAsyncData } from '../../hooks/useAsyncData';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { formatDate, formatDateTime } from '../../lib/utils';

const QUICK_ACTIONS = [
  { label: 'Edit any page & photos', to: '/admin/pages', icon: Sparkles, managerOnly: true },
  { label: 'Edit homepage slider', to: '/admin/homepage', icon: FolderOpen, managerOnly: true },
  { label: 'Write a news story', to: '/admin/news/new', icon: Newspaper, managerOnly: false },
  { label: 'Add an event', to: '/admin/events/new', icon: CalendarDays, managerOnly: false },
  { label: 'Upload gallery images', to: '/admin/gallery', icon: Images, managerOnly: false },
  { label: 'Review enquiries', to: '/admin/enquiries', icon: Inbox, managerOnly: false },
];

const EMPTY_STATS = {
  news: { total: 0, published: 0, drafts: 0 },
  events: { total: 0, upcoming: 0, drafts: 0 },
  content: {},
  contactEnquiries: { total: 0, unread: 0, new: 0 },
  admissionEnquiries: { total: 0, unread: 0, new: 0, enrolled: 0 },
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="admin-card p-5">
            <div className="skeleton h-3 w-24 rounded-full" />
            <div className="skeleton mt-4 h-8 w-16 rounded-full" />
            <div className="skeleton mt-3 h-3 w-32 rounded-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="admin-card h-80 p-5">
          <div className="skeleton h-4 w-40 rounded-full" />
        </div>
        <div className="admin-card h-80 p-5">
          <div className="skeleton h-4 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ item }) {
  return (
    <li className="flex gap-3 border-b border-forest-900/5 px-4 py-3 last:border-0">
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-400" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs leading-5 text-forest-950/80">{item.description || item.action}</p>
        <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.1em] text-forest-900/40">
          {item.userName || 'Website'} · {formatDateTime(item.createdAt)}
        </p>
      </div>
    </li>
  );
}

export default function Dashboard() {
  const { user, canManage } = useAuth();
  const { data, loading, error, reload } = useAsyncData(async () => {
    const { data: response } = await api.get('/admin/dashboard');
    return response.data;
  }, []);

  const stats = data || EMPTY_STATS;
  const content = stats.content || {};
  const firstName = String(user?.name || 'Administrator').split(' ')[0];
  const actions = QUICK_ACTIONS.filter((action) => !action.managerOnly || canManage);
  const needsAttention = (stats.contactEnquiries?.unread || 0) + (stats.admissionEnquiries?.unread || 0);

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Overview"
        title={`Good to see you, ${firstName}.`}
        description="A live summary of the website, admissions enquiries and school content."
        actions={
          <>
            <Link to="/admin/enquiries" className="btn-outline btn-sm">
              <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
              Enquiry inbox
              {needsAttention ? (
                <span className="ml-1 rounded-full bg-gold-400 px-1.5 py-0.5 text-[0.6rem] font-bold text-forest-950">
                  {needsAttention}
                </span>
              ) : null}
            </Link>
            <a href="/" target="_blank" rel="noreferrer" className="btn-primary btn-sm">
              View website
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </>
        }
      />

      {error ? <ErrorState title="The dashboard could not be loaded" message={error} onRetry={reload} /> : null}

      {loading && !data ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Admission enquiries"
              value={stats.admissionEnquiries?.total || 0}
              note={`${stats.admissionEnquiries?.new || 0} new · ${stats.admissionEnquiries?.unread || 0} unread`}
              icon={ClipboardList}
              to="/admin/enquiries?tab=admission"
            />
            <AdminStatCard
              label="Contact enquiries"
              value={stats.contactEnquiries?.total || 0}
              note={`${stats.contactEnquiries?.new || 0} new · ${stats.contactEnquiries?.unread || 0} unread`}
              icon={Inbox}
              to="/admin/enquiries?tab=contact"
            />
            <AdminStatCard
              label="Published news"
              value={stats.news?.published || 0}
              note={`${stats.news?.drafts || 0} draft${stats.news?.drafts === 1 ? '' : 's'} waiting`}
              icon={Newspaper}
              to="/admin/news"
            />
            <AdminStatCard
              label="Upcoming events"
              value={stats.events?.upcoming || 0}
              note={`${stats.events?.total || 0} event${stats.events?.total === 1 ? '' : 's'} in total`}
              icon={CalendarDays}
              to="/admin/events"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <section className="admin-card overflow-hidden">
              <header className="flex items-center justify-between border-b border-forest-900/10 px-5 py-4">
                <div>
                  <h2 className="font-sans text-sm font-semibold text-forest-950">Latest enquiries</h2>
                  <p className="mt-0.5 text-[0.68rem] text-forest-900/45">Families waiting to hear from the school office.</p>
                </div>
                <Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-950">
                  View all
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </header>

              <div className="divide-y divide-forest-900/5">
                {(stats.recentAdmissions || []).slice(0, 3).map((item) => (
                  <Link
                    key={`admission-${item.id}`}
                    to="/admin/enquiries?tab=admission"
                    className="flex items-start justify-between gap-4 px-5 py-3.5 transition hover:bg-forest-50/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-forest-950">
                        {item.studentName}
                        {!item.isRead ? <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold-500 align-middle" /> : null}
                      </p>
                      <p className="mt-0.5 text-[0.68rem] text-forest-900/45">
                        Admission · {item.classLevel} · {item.boarding === 'boarding' ? 'Boarding' : 'Day'}
                      </p>
                    </div>
                    <span className="shrink-0 text-[0.62rem] text-forest-900/35">{formatDate(item.createdAt)}</span>
                  </Link>
                ))}

                {(stats.recentEnquiries || []).slice(0, 3).map((item) => (
                  <Link
                    key={`contact-${item.id}`}
                    to="/admin/enquiries?tab=contact"
                    className="flex items-start justify-between gap-4 px-5 py-3.5 transition hover:bg-forest-50/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-forest-950">
                        {item.fullName}
                        {!item.isRead ? <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold-500 align-middle" /> : null}
                      </p>
                      <p className="mt-0.5 truncate text-[0.68rem] text-forest-900/45">Contact · {item.subject}</p>
                    </div>
                    <span className="shrink-0 text-[0.62rem] text-forest-900/35">{formatDate(item.createdAt)}</span>
                  </Link>
                ))}

                {!stats.recentAdmissions?.length && !stats.recentEnquiries?.length ? (
                  <p className="px-5 py-12 text-center text-sm text-forest-900/40">
                    No enquiries yet. They will appear here as soon as someone uses a website form.
                  </p>
                ) : null}
              </div>
            </section>

            <section className="admin-card overflow-hidden">
              <header className="flex items-center justify-between border-b border-forest-900/10 px-5 py-4">
                <div>
                  <h2 className="font-sans text-sm font-semibold text-forest-950">Recent activity</h2>
                  <p className="mt-0.5 text-[0.68rem] text-forest-900/45">Who changed what, and when.</p>
                </div>
                <Link to="/admin/activity" className="text-xs font-semibold text-forest-700 hover:text-forest-950">
                  Full log
                </Link>
              </header>
              <ul>
                {(stats.recentActivity || []).slice(0, 6).map((item) => (
                  <ActivityItem key={item.id} item={item} />
                ))}
                {!stats.recentActivity?.length ? (
                  <li className="px-5 py-12 text-center text-sm text-forest-900/40">Activity will appear here after the first change.</li>
                ) : null}
              </ul>
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <section>
              <h2 className="font-sans text-sm font-semibold text-forest-950">Quick actions</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {actions.map((action) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-forest-700/25 hover:shadow-soft"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                      <action.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-forest-950">{action.label}</span>
                    <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-forest-900/25 transition group-hover:text-forest-700" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="admin-card p-5">
              <h2 className="font-sans text-sm font-semibold text-forest-950">Website content</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: 'Programmes', value: content.programmes || 0, to: '/admin/programmes', icon: GraduationCap, managerOnly: true },
                  { label: 'Facilities', value: content.facilities || 0, to: '/admin/facilities', icon: FolderOpen, managerOnly: true },
                  { label: 'Gallery images', value: content.galleryImages || 0, to: '/admin/gallery', icon: Images, managerOnly: false },
                  { label: 'Testimonials', value: content.testimonials || 0, to: '/admin/testimonials', icon: Quote, managerOnly: true },
                  { label: 'FAQs', value: content.faqs || 0, to: '/admin/admissions', icon: ClipboardList, managerOnly: true },
                  { label: 'Administrators', value: content.users || 0, to: '/admin/users', icon: Users, managerOnly: false },
                ].map((item) =>
                  item.managerOnly && !canManage ? null : (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="rounded-xl border border-forest-900/10 bg-forest-50/40 p-3 transition hover:border-forest-700/25 hover:bg-forest-50"
                    >
                      <item.icon className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                      <dd className="mt-2 font-display text-xl text-forest-950">{item.value}</dd>
                      <dt className="text-[0.62rem] uppercase tracking-[0.1em] text-forest-900/45">{item.label}</dt>
                    </Link>
                  ),
                )}
              </dl>
            </section>
          </div>

          {(stats.news?.total || 0) + (stats.events?.total || 0) === 0 ? (
            <HelpNote>
              The website is ready for content. Start by publishing a welcome news story or adding a school event. Empty sections are
              hidden on the public website until content is published.
            </HelpNote>
          ) : null}
        </>
      )}
    </div>
  );
}
