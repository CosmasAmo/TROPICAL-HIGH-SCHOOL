import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  History,
  Home,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Quote,
  School,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import Logo from '../common/Logo';
import { PageLoader } from '../common/Loading';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { api } from '../../lib/api';
import { ADMIN_NAV, ROLE_LABELS } from '../../lib/constants';
import { cn, initials } from '../../lib/utils';

const ICONS = {
  LayoutDashboard,
  School,
  Home,
  FileText,
  GraduationCap,
  ClipboardList,
  Newspaper,
  CalendarDays,
  Images,
  FolderOpen,
  Building2,
  Quote,
  Inbox,
  Settings,
  Users,
  History,
  UserCog,
};

const GROUPS = [
  { label: 'Overview', paths: ['/admin'] },
  { label: 'School', paths: ['/admin/profile', '/admin/homepage', '/admin/pages', '/admin/programmes', '/admin/admissions'] },
  { label: 'Publishing', paths: ['/admin/news', '/admin/events', '/admin/gallery', '/admin/media', '/admin/facilities', '/admin/testimonials'] },
  { label: 'Community', paths: ['/admin/enquiries'] },
  { label: 'System', paths: ['/admin/settings', '/admin/users', '/admin/activity', '/admin/account'] },
];

export default function AdminLayout() {
  const { user, loading, logout, canManage, isSuperAdmin } = useAuth();
  const { profile } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState({ contact: 0, admission: 0, items: [] });

  const visibleNav = useMemo(
    () =>
      ADMIN_NAV.filter((item) => {
        if (item.manager && !canManage) return false;
        if (item.superAdmin && !isSuperAdmin) return false;
        return true;
      }),
    [canManage, isSuperAdmin],
  );

  const current =
    visibleNav.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))) ||
    visibleNav[0];

  useEffect(() => {
    setSidebarOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        if (!active) return;
        const contact = data.data.contactEnquiries?.unread || 0;
        const admission = data.data.admissionEnquiries?.unread || 0;
        const items = [
          ...(data.data.recentEnquiries || []).slice(0, 3).map((item) => ({
            id: `c-${item.id}`,
            title: item.fullName,
            description: item.subject,
            createdAt: item.createdAt,
            unread: !item.isRead,
            to: '/admin/enquiries?tab=contact',
          })),
          ...(data.data.recentAdmissions || []).slice(0, 3).map((item) => ({
            id: `a-${item.id}`,
            title: item.studentName,
            description: `${item.classLevel} · ${item.boarding === 'boarding' ? 'Boarding' : 'Day'}`,
            createdAt: item.createdAt,
            unread: !item.isRead,
            to: '/admin/enquiries?tab=admission',
          })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setNotifications({ contact, admission, items });
      } catch {
        // The bell is supplementary; a failed poll should stay silent.
      }
    };
    load();
    const timer = window.setInterval(load, 90000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user, location.pathname]);

  if (loading) return <PageLoader label="Checking your session…" />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const unread = notifications.contact + notifications.admission;

  const signOut = async () => {
    await logout();
    toast.success('Signed out.');
    navigate('/admin/login', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-forest-950 text-cream">
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-cream/10 px-5">
        <Logo light to="/admin" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/70 hover:bg-white/10 lg:hidden"
          aria-label="Close administration menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-5" aria-label="Administration">
        {GROUPS.map((group) => {
          const items = visibleNav.filter((item) => group.paths.includes(item.to));
          if (!items.length) return null;
          return (
            <div key={group.label} className="mb-5">
              <p className="mb-2 px-3 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-cream/30">{group.label}</p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = ICONS[item.icon] || Home;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium transition',
                            isActive
                              ? 'bg-cream/10 text-cream shadow-inset'
                              : 'text-cream/55 hover:bg-white/5 hover:text-cream',
                          )
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                        <span className="flex-1">{item.label}</span>
                        {item.to === '/admin/enquiries' && unread > 0 ? (
                          <span className="rounded-full bg-gold-400 px-1.5 py-0.5 text-[0.6rem] font-bold text-forest-950">
                            {unread > 99 ? '99+' : unread}
                          </span>
                        ) : null}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-cream/10 p-4">
        <p className="text-[0.62rem] leading-5 text-cream/35">
          {profile?.motto || 'In God We Trust'}
          <span className="mx-1.5">·</span>
          {profile?.location || 'Idudi'}
        </p>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-cream/55 hover:text-gold-200"
        >
          View public website
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist">
      <Helmet>
        <title>{current?.label ? `${current.label} | Tropical High School Administration` : 'Administration | Tropical High School'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17.5rem] lg:block">{sidebar}</aside>

      <div
        className={cn(
          'fixed inset-0 z-50 bg-forest-950/45 backdrop-blur-sm transition lg:hidden',
          sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-[17.5rem] transition-transform duration-300 ease-editorial lg:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-hidden={!sidebarOpen}
      >
        {sidebar}
      </aside>

      <div className="lg:pl-[17.5rem]">
        <header className="sticky top-0 z-30 border-b border-forest-900/10 bg-white/90 backdrop-blur">
          <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-forest-900/10 text-forest-900 lg:hidden"
              aria-label="Open administration menu"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-forest-900/35">Administration</p>
              <h1 className="truncate font-sans text-sm font-semibold text-forest-950">{current?.label || 'Overview'}</h1>
            </div>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-forest-900/10 px-3 py-2 text-xs font-medium text-forest-900/65 transition hover:border-forest-800 hover:text-forest-950 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View site
            </a>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative grid h-10 w-10 place-items-center rounded-xl border border-forest-900/10 text-forest-900/60 transition hover:bg-forest-50 hover:text-forest-950"
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                aria-expanded={notificationsOpen}
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unread > 0 ? (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold-500 ring-2 ring-white" />
                ) : null}
              </button>

              {notificationsOpen ? (
                <div className="absolute right-0 top-12 w-[20rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-forest-900/10 bg-white shadow-lift">
                  <div className="flex items-center justify-between border-b border-forest-900/10 px-4 py-3">
                    <p className="text-xs font-semibold text-forest-950">Recent notifications</p>
                    <span className="text-[0.62rem] font-medium uppercase tracking-[0.1em] text-forest-900/40">
                      {unread} unread
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.items.length ? (
                      notifications.items.map((item) => (
                        <Link
                          key={item.id}
                          to={item.to}
                          className="flex gap-3 border-b border-forest-900/5 px-4 py-3 transition last:border-0 hover:bg-forest-50/60"
                        >
                          <span
                            className={cn(
                              'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                              item.unread ? 'bg-gold-500' : 'bg-forest-900/15',
                            )}
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-forest-950">{item.title}</span>
                            <span className="mt-0.5 block truncate text-[0.68rem] text-forest-900/50">{item.description}</span>
                          </span>
                        </Link>
                      ))
                    ) : (
                      <p className="px-4 py-8 text-center text-xs text-forest-900/40">No new enquiries or activity.</p>
                    )}
                  </div>
                  <Link
                    to="/admin/enquiries"
                    className="flex items-center justify-between border-t border-forest-900/10 bg-forest-50/50 px-4 py-3 text-xs font-semibold text-forest-800 hover:bg-forest-50"
                  >
                    Open the enquiry inbox
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 border-l border-forest-900/10 pl-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-800 text-[0.68rem] font-semibold text-cream">
                {initials(user.name)}
              </span>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-xs font-semibold text-forest-950">{user.name}</p>
                <p className="text-[0.62rem] text-forest-900/45">{ROLE_LABELS[user.role] || user.role}</p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="ml-1 grid h-9 w-9 place-items-center rounded-xl text-forest-900/45 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[92rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {user.role === 'editor' ? (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-6 text-sky-900/75">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                You are signed in as an editor. You can publish news, events and gallery images. Management, settings and delete
                actions are reserved for administrators.
              </span>
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
