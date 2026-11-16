# Tropical High School Web Application & Portal

Official website and administrative portal for **Tropical High School**, located in Idudi, Bugweri District, Eastern Uganda. Founded in 2016 (UNEB Centre No. U3834), offering O-Level, A-Level, and UVTAB practical vocational programmes.

---

## 🏛️ System Architecture

This full-stack application consists of:

- **Frontend (`client/`)**: Modern React 18 single-page application built with Vite, Tailwind CSS, Framer Motion animations, Lucide icons, Sonner toast notifications, and dynamic SEO management via React Helmet Async.
- **Backend (`server/`)**: Express.js REST API with MySQL2 connection pooling, JWT cookie sessions, CSRF double-submit protection, Rate limiting, Multer file and image processing (with Sharp optimization), and activity audit logging.
- **Database (`tropical_high_school`)**: MariaDB / MySQL with schema migrations and seed scripts containing authentic school historical records, programmes, facilities, and administration users.

---

## 🚀 Quick Start

### 1. Start MySQL Server (XAMPP)
Ensure MySQL is running on port `3306`:
- Open **XAMPP Control Panel** and click **Start** next to MySQL, **OR**
- Run `C:\xampp\mysql_start.bat` in a terminal.

### 2. Run Database Migrations & Seed (Already applied)
```bash
npm run db:migrate
npm run db:seed
```

### 3. Start Development Servers (API + Client)
Run both backend API (`http://localhost:5000`) and frontend Vite dev server (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

### 4. Build & Run in Production Mode
```bash
# Build frontend bundle
npm run build

# Run production server (serves both API and SPA bundle on port 5000)
npm start
```

---

## 🔐 Administration Credentials

An initial super administrator account has been seeded into the database:

- **Portal URL**: `https://tropicalhighschoolidudi.ac.ug/admin/login` (or `/login`)
- **Email**: `admin@tropicalhighschoolidudi.ac.ug`
- **Password**: `Tropical@2026`
- **One-time Setup Token**: `8dcf1a631e0a0a45f461a64c85aff7f2` (for `/admin/setup` if ever resetting)

---

## 🧭 Pages & Capabilities

### Public Portal
- **Home (`/`)**: Hero banner, live fact counters, welcome message, academic pillars, upcoming events, published news, campus photo reel, testimonials.
- **About (`/about`)**: School founding story (Mr. Kato Moses & Mr. Kisame Moses), mission, vision, motto, UNEB registration details.
- **Academics (`/academics`)**: O-Level (S1–S4), A-Level (S5–S6), science & arts, UVTAB vocational tracks (Fashion & Design, Computer Applications, Carpentry, Electrical Installation), and department subject lists.
- **Admissions (`/admissions`)**: Interactive online admission enquiry form with document upload (PDF/Images), requirements checklist, procedure timeline, and admission FAQs.
- **School Life (`/school-life`)**: Co-curricular activities (MDD, debate, poetry), sports teams (football, netball, volleyball, chess), and student community photos.
- **Facilities (`/facilities`)**: Science lab, computer lab with internet access, school library, boarding facilities, and dining hall.
- **News (`/news`, `/news/:slug`)**: Filterable news articles by category, featured stories, social sharing links, reading time estimates.
- **Events (`/events`, `/events/:slug`)**: Calendar of upcoming and past school events, .ICS calendar file download, location details.
- **Gallery (`/gallery`)**: Category-filtered image grid with fullscreen lightbox viewer.
- **Contact (`/contact`)**: Interactive enquiry contact form, physical address (Idudi, Bugweri District), Google Maps link, and direct phone/email shortcuts.

### Admin Portal (`/admin`)
- **Overview Dashboard (`/admin`)**: Real-time counter metrics, recent enquiries, latest news drafts, and audit log stream.
- **School Profile (`/admin/profile`)**: Manage school registration, motto, mission, vision, history, and core values.
- **Homepage Blocks (`/admin/homepage`)**: Live editor for hero banners, statistics strip, pull quotes, and call to action.
- **Page Copy (`/admin/pages`)**: Live copywriting manager for every public page.
- **Programmes & Departments (`/admin/programmes`)**: Create/edit academic tracks, subjects, course highlights, and departments.
- **Admissions Configuration (`/admin/admissions`)**: Application guidelines, requirement lists, and admission FAQs.
- **News Manager (`/admin/news`)**: Article CRUD, category management, featured pinning, and draft/published toggling.
- **Events Manager (`/admin/events`)**: School calendar CRUD with start/end datetimes, venues, and descriptions.
- **Photo Gallery (`/admin/gallery`)**: Photo uploads, category tagging, captions, and display ordering.
- **Media Library (`/admin/media`)**: Image asset explorer across categories (`school`, `news`, `gallery`, `facilities`, `brand`), direct URL copying, and file deletion.
- **Facilities Manager (`/admin/facilities`)**: Edit campus infrastructure, equipment highlights, icons, and photos.
- **Testimonials Manager (`/admin/testimonials`)**: Publish, edit, and reorder quotes from parents and alumni.
- **Enquiries Inbox (`/admin/enquiries`)**: Process and status-track admission applications (with secure document downloads) and general inquiries, plus internal staff notes.
- **Site Settings (`/admin/settings`)**: Telephone numbers, official emails, social media channels, and global SEO metadata.
- **Staff Accounts (`/admin/users`)**: Create, deactivate, and assign roles (`super_admin`, `admin`, `editor`) to staff members.
- **Activity Audit Log (`/admin/activity`)**: Immutable chronological log of all administrator operations and IP addresses.
- **My Account (`/admin/account`)**: Administrator profile and password reset form.

---

## 🛠️ Verification & Testing

To test the entire stack (syntax validation + Vite production build):
```bash
npm run check
```
