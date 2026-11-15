import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/public/PublicLayout';
import ScrollToTop from './components/common/ScrollToTop';
import { PageLoader } from './components/common/Loading';
import { ManagerOnly, SuperAdminOnly } from './components/admin/RoleGate';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Academics = lazy(() => import('./pages/Academics'));
const Admissions = lazy(() => import('./pages/Admissions'));
const SchoolLife = lazy(() => import('./pages/SchoolLife'));
const Facilities = lazy(() => import('./pages/Facilities'));
const News = lazy(() => import('./pages/News'));
const NewsArticle = lazy(() => import('./pages/NewsArticle'));
const Events = lazy(() => import('./pages/Events'));
const EventDetail = lazy(() => import('./pages/EventDetail'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Login = lazy(() => import('./pages/admin/Login'));
const Setup = lazy(() => import('./pages/admin/Setup'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const SchoolProfile = lazy(() => import('./pages/admin/SchoolProfile'));
const HomepageContent = lazy(() => import('./pages/admin/HomepageContent'));
const PageContent = lazy(() => import('./pages/admin/PageContent'));
const ProgrammesAdmin = lazy(() => import('./pages/admin/ProgrammesAdmin'));
const AdmissionsAdmin = lazy(() => import('./pages/admin/AdmissionsAdmin'));
const NewsAdmin = lazy(() => import('./pages/admin/NewsAdmin'));
const NewsEditor = lazy(() => import('./pages/admin/NewsEditor'));
const EventsAdmin = lazy(() => import('./pages/admin/EventsAdmin'));
const EventEditor = lazy(() => import('./pages/admin/EventEditor'));
const GalleryAdmin = lazy(() => import('./pages/admin/GalleryAdmin'));
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary'));
const FacilitiesAdmin = lazy(() => import('./pages/admin/FacilitiesAdmin'));
const TestimonialsAdmin = lazy(() => import('./pages/admin/TestimonialsAdmin'));
const EnquiriesAdmin = lazy(() => import('./pages/admin/EnquiriesAdmin'));
const SiteSettings = lazy(() => import('./pages/admin/SiteSettings'));
const UsersAdmin = lazy(() => import('./pages/admin/UsersAdmin'));
const ActivityLog = lazy(() => import('./pages/admin/ActivityLog'));
const Account = lazy(() => import('./pages/admin/Account'));

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="academics" element={<Academics />} />
            <Route path="admissions" element={<Admissions />} />
            <Route path="school-life" element={<SchoolLife />} />
            <Route path="facilities" element={<Facilities />} />
            <Route path="news" element={<News />} />
            <Route path="news/:slug" element={<NewsArticle />} />
            <Route path="events" element={<Events />} />
            <Route path="events/:slug" element={<EventDetail />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/setup" element={<Setup />} />
          <Route path="/login" element={<Navigate to="/admin/login" replace />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route
              path="profile"
              element={
                <ManagerOnly>
                  <SchoolProfile />
                </ManagerOnly>
              }
            />
            <Route
              path="homepage"
              element={
                <ManagerOnly>
                  <HomepageContent />
                </ManagerOnly>
              }
            />
            <Route
              path="pages"
              element={
                <ManagerOnly>
                  <PageContent />
                </ManagerOnly>
              }
            />
            <Route
              path="programmes"
              element={
                <ManagerOnly>
                  <ProgrammesAdmin />
                </ManagerOnly>
              }
            />
            <Route
              path="admissions"
              element={
                <ManagerOnly>
                  <AdmissionsAdmin />
                </ManagerOnly>
              }
            />
            <Route path="news" element={<NewsAdmin />} />
            <Route path="news/new" element={<NewsEditor />} />
            <Route path="news/:id/edit" element={<NewsEditor />} />
            <Route path="events" element={<EventsAdmin />} />
            <Route path="events/new" element={<EventEditor />} />
            <Route path="events/:id/edit" element={<EventEditor />} />
            <Route path="gallery" element={<GalleryAdmin />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route
              path="facilities"
              element={
                <ManagerOnly>
                  <FacilitiesAdmin />
                </ManagerOnly>
              }
            />
            <Route
              path="testimonials"
              element={
                <ManagerOnly>
                  <TestimonialsAdmin />
                </ManagerOnly>
              }
            />
            <Route path="enquiries" element={<EnquiriesAdmin />} />
            <Route
              path="settings"
              element={
                <ManagerOnly>
                  <SiteSettings />
                </ManagerOnly>
              }
            />
            <Route
              path="users"
              element={
                <SuperAdminOnly>
                  <UsersAdmin />
                </SuperAdminOnly>
              }
            />
            <Route path="activity" element={<ActivityLog />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
