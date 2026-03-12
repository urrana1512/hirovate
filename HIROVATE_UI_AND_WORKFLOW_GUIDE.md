# Hirovate (JobFest) — Complete Frontend UI Design System & End-to-End Project Workflow

> **Purpose:** This document is a single-source-of-truth architectural, UI/UX, and functional workflow reference for the **Hirovate (JobFest)** platform (`d:\Projects\JobFest`). It is structured so any developer or AI assistant (such as Claude AI) can immediately understand the visual design system, layout shells, all role-based panels, animations, database models, REST APIs, WebSocket events, and end-to-end user workflows.

---

## 1. Tech Stack & Project Topology

### Frontend (`client/`)
- **Framework & Build:** React `19.2.6` + Vite `8.0.12`
- **Routing:** `react-router-dom` `7.15.1` (`BrowserRouter`, nested routes with `<Outlet />`)
- **UI & Styling:** Bootstrap `5.3.8`, `react-bootstrap` `2.10.10`, custom CSS variables & utility classes (`index.css`, `MainLayout.css`, `PublicNavbar.css`, `SkeletonLoader.css`)
- **Icons:** `react-icons` (`5.6.0`, primarily `react-icons/fi` Feather icons)
- **Animations:** `framer-motion` `12.38.0` + CSS keyframes & transitions
- **Data Fetching & State:** `axios` `1.16.1` (via `client/src/services/api.js`) + `@tanstack/react-query` `5.100.10` (`QueryClientProvider` configured in `main.jsx`)
- **Charts & Visualizations:** `recharts` `3.8.1` (`AreaChart`, `BarChart`, `LineChart`, `PieChart`)
- **Real-time:** `socket.io-client` `4.8.3` (`client/src/services/socket.js`)
- **Notifications:** `react-toastify` `11.1.0` (`<ToastContainer position="top-right" autoClose={3000} theme="colored" />`)

### Backend (`server/`)
- **Runtime & Framework:** Node.js + Express `5.2.1` + HTTP server with `socket.io` `4.8.3`
- **Database:** MongoDB via Mongoose `9.6.2` (`mongodb://localhost:27017/hirovate` fallback)
- **Auth & Security:** `jsonwebtoken` (30d JWT), `bcryptjs`, `helmet` (with `contentSecurityPolicy: false` to allow local frames and Web Speech API), `cors`, `morgan`
- **File / Media / PDF / QR / Comms:** `pdfkit`, `qrcode`, `nodemailer` (Gmail), `twilio`, `cloudinary`, `multer` (plus client-side base64 `FileReader` uploads up to 1MB in wizards)

---

## 2. Frontend Design System: Colors, Typography, Radii & Shadows

All global design tokens are defined in `client/src/index.css`. The platform intentionally uses **two complementary visual palettes**:
1. **Public / Marketing & Auth Theme (`--public-*`)** — High-contrast editorial navy, warm brown, soft beige, and sage.
2. **Authenticated Dashboard / App Theme (`--primary-*`, `--accent-*`, Light/Dark mode)** — Clean corporate blue & teal SaaS workspace with `data-theme="dark"` support.

### 2.1 Color Palette

#### A. Public & Auth Theme Tokens (`:root` in `client/src/index.css`)
| Token | Hex / Value | Role & Usage |
| :--- | :--- | :--- |
| `--public-primary` | `#0A2947` | Deep Navy — public navbar, hero grid background, footer, dark banners, headings (`.text-public-primary`, `.bg-public-dark`) |
| `--public-secondary` | `#F3E4C9` | Soft Beige — brand logo text in navbar/footer, hero/banner headings, warm section tint (`.bg-public-beige` at `rgba(243, 228, 201, 0.15)`, `.bg-public-beige-full` solid) |
| `--public-neutral` | `#D3D4C0` | Sage Gray-Green — soft badges (`.badge-public-sage`), subtle card borders (`rgba(211, 212, 192, 0.4)`), marquee background (`rgba(211, 212, 192, 0.1)`) |
| `--public-accent` | `#8B5E3C` | Warm Brown — primary public CTAs (`.btn-public-primary`, hover `#724d31`), active underline indicator, accent badges (`.badge-public-accent`), hero spotlight glow (`rgba(139, 94, 60, 0.32)`) |
| Scrolled Navbar | `#071f37` | Darker navy applied to `.public-navbar.scrolled` when `window.scrollY > 50` |

#### B. Authenticated Dashboard Tokens (Light Mode `:root`)
| Token | Hex / Value | Role & Usage |
| :--- | :--- | :--- |
| `--primary-color` | `#2b5c8f` | Soft Corporate Blue — active sidebar accent, primary buttons (`.btn-primary`), headings, charts, links |
| `--primary-dark` | `#1e4266` | Hover/focus state for primary buttons & links |
| `--primary-light` | `#e6f0fa` | Active sidebar highlight indicator, icon badges (`.bg-primary-light`) |
| `--accent-color` | `#128c7e` | Professional Teal — secondary CTAs (`.btn-accent`), Skill Analytics bar chart |
| `--accent-hover` | `#0e7265` | Hover/focus state for `.btn-accent` |
| `--bg-color` | `#f8f9fa` | Application canvas / content background |
| `--surface-color` | `#ffffff` | Cards (`.premium-card`), sidebar, top navbar, form inputs |
| `--text-main` | `#2d3748` | Primary body & heading text |
| `--text-muted` | `#718096` | Secondary labels, captions, table headers |

#### C. Authenticated Dashboard Tokens (Dark Mode `[data-theme='dark']`)
Toggled via `Navbar.jsx` moon/sun button (`localStorage.getItem('theme') === 'dark'` sets `document.body.setAttribute('data-theme', 'dark')`):
| Token | Hex / Value | Role |
| :--- | :--- | :--- |
| `--bg-color` | `#0f172a` | Slate 900 canvas background |
| `--surface-color` | `#1e293b` | Slate 800 cards, sidebar, top navbar, inputs |
| `--text-main` | `#f1f5f9` | Slate 100 primary text |
| `--text-muted` | `#94a3b8` | Slate 400 muted text |
| `--primary-light` | `#1e3a5f` | Deep blue active indicator tint |
| Form Border | `#334155` | Slate 700 input borders |
| Scrollbar Thumb | `#475569` | Slate 600 custom scrollbar thumb (light mode: `#cbd5e1`, hover `#94a3b8`) |
| Glass Panel | `rgba(30, 41, 59, 0.7)` | Dark mode `.glass-panel` (light mode: `rgba(255, 255, 255, 0.7)` + `backdrop-filter: blur(12px)`) |
| Logo Theme Swap | `.logo-light-only` / `.logo-dark-only` | Automatically hides/shows `/logo-light.png` vs `/logo-dark.png` based on `body[data-theme='dark']` |

#### D. Semantic Status Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--success-color` | `#38a169` | Approved status, ATS score circle, attendance pass |
| `--warning-color` | `#dd6b20` | Pending / `turn_near` / `more_info` alerts |
| `--danger-color` | `#e53e3e` | Rejected / closed drive / absent / destructive actions |
| `--info-color` | `#3182ce` | Informational badges and stats |

#### E. Radii, Shadows & Transitions
- **Radii:** `--radius-sm: 6px`, `--radius-md: 12px`, `--radius-lg: 20px`, `--radius-pill: 9999px`
- **Shadows:**
  - `--shadow-sm`: `0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)`
  - `--shadow-md`: `0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)`
  - `--shadow-lg`: `0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -2px rgba(0,0,0,0.025)`
  - `--shadow-hover`: `0 14px 24px -4px rgba(0,0,0,0.08), 0 8px 12px -4px rgba(0,0,0,0.04)`
  - Dark mode overrides `--shadow-sm/md/lg/hover` with `0.3`–`0.4` alpha.
- **Transitions:** `--transition-fast: 0.15s ease-in-out`, `--transition-normal: 0.3s ease-in-out`

---

### 2.2 Typography & Type Scale

Imported via Google Fonts in `client/src/index.css`:
- **Primary Body Font:** `'Inter', sans-serif` (weights 300, 400, 500, 600, 700) — `0.9375rem` (`15px`), `line-height: 1.5` (`0.875rem` / `14px` on `<= 576px`).
- **Heading Font:** `'Manrope', 'Inter', sans-serif` (weights 600, 700, 800) — applied to `h1`–`h6` with `font-weight: 700`, `line-height: 1.25`, `letter-spacing: -0.01em`.
- **Brand / Hero Display Accent Font:** `'Poppins', sans-serif` (weights 300–700) — used on `.sidebar-logo` and `Home.jsx` hero `<h1>`.
- **Monospace Data Font:** `'JetBrains Mono', Courier, monospace` — applied via `.font-mono`, `.code-text`, `.mono-data` (`0.8125rem`, `letter-spacing: -0.02em`) for KPI numbers, IDs, percentages, registration numbers, and typewriter cursors.
- **Editorial Quote Glyph:** `'Georgia, serif'` used for oversized opening quote mark in `TestimonialCarousel.jsx`.

#### Responsive Fluid Type Scale (`client/src/index.css`)
| Selector / Class | Size | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- |
| `h1, .fs-hero` | `clamp(1.75rem, 4vw, 2.75rem)` | `1.2` | `-0.015em` |
| `h2, .fs-section` | `clamp(1.25rem, 3vw, 1.75rem)` | `1.25` | `-0.01em` |
| `h3, .fs-widget` | `clamp(1rem, 2vw, 1.125rem)` | `1.3` | `-0.005em` |
| `.table td, .table th, .dashboard-data` | `0.875rem` (`0.8125rem` at `<= 992px`) | — | — |
| `.fs-meta, .small, small` | `0.8125rem` (`0.75rem` at `<= 576px`) | — | — |

---

### 2.3 Animations & Interactive Motion

1. **Global Route Transitions (`App.jsx` & `PageTransition.jsx`):**
   - `<AnimatePresence mode="wait">` wraps `<Routes>` in `App.jsx`.
   - `<PageTransition>` wraps authenticated pages with `initial={{ opacity: 0, y: 10 }}`, `animate={{ opacity: 1, y: 0 }}`, `exit={{ opacity: 0, y: -10 }}`, `transition={{ duration: 0.3, ease: 'easeInOut' }}`.
2. **Sidebar Active Indicator (`Sidebar.jsx`):**
   - Framer Motion shared-layout pill `<motion.div layoutId="activeSidebarIndicator" />` slides between active nav items with `transition={{ type: 'spring', stiffness: 380, damping: 30 }}`.
3. **Staggered Dashboard Bento Grids (`StudentDashboard`, `RecruiterDashboard`, `AdminDashboard`, `OrganizerDashboard`):**
   - `containerVariants`: `staggerChildren: 0.05` (or `0.06`).
   - `itemVariants`: `hidden: { opacity: 0, y: 12 }` -> `show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } }`.
4. **Typewriter Greeting Reveal:**
   - All 4 role dashboards reveal their welcome heading character-by-character (`setInterval` at `40ms`–`45ms` per character) followed by a cursor `|`.
5. **Public Landing Animations:**
   - **Hero Entrance (`Home.jsx`):** Heading fades/slides up (`y: 30 -> 0`, `duration: 0.7`), `DashboardMockupPreview` floats up (`y: 60 -> 0`, `delay: 0.2`, `duration: 0.8`).
   - **Floating Mockup Badges (`DashboardMockupPreview.jsx`):** 3 floating status cards oscillate vertically infinitely (`y: [0, -10, 0]` / `[0, 8, 0]` / `[-5, 5, -5]`, `3.5s`–`4.5s`, `easeInOut`).
   - **Logo Marquee (`LogoMarquee.jsx`):** Continuous horizontal scroll (`x: [0, -1000]`, `duration: 25`, `ease: 'linear'`, `repeat: Infinity`).
   - **Count-Up Stats (`StatCounter.jsx`):** `IntersectionObserver` (`threshold: 0.1`) animates numeric counters from `0` to `endValue` over `1500ms` (`16ms` tick).
   - **Hover Lifts (`EventCard`, `JobCard`, `FeatureCard`, `.premium-card`, `.hover-lift-public`):** `translateY(-4px)` to `translateY(-6px)` with `--shadow-hover` / `--shadow-lg`.
   - **Accordion & Carousel (`FAQAccordion.jsx`, `TestimonialCarousel.jsx`):** Smooth height collapse (`duration: 0.2`), horizontal slide transitions (`x: ±15`), and a 5-second linear progress bar at the bottom of the testimonial stat card.
6. **Wizard & Tab Transitions (`Register`, `CompleteProfileWizard`, `CreateJobFestWizard`, `MyJobFests`, `HowItWorks`):**
   - `<AnimatePresence mode="wait">` with `x: ±10..20` or `y: ±10..15` directional step/tab slides.
7. **Skeleton Loading Shimmer (`SkeletonLoader.css`):**
   - `@keyframes shimmer` sweeps a `200%` linear gradient (`#e2e8f0 -> #f1f5f9 -> #e2e8f0`, dark mode `#334155 -> #475569 -> #334155`) at `1.5s infinite`.
8. **ATS Circular SVG Gauge & Progress Bars (`ResumeAnalyzer.jsx`):**
   - Animated SVG `strokeDashoffset` ring + count-up score (`15ms` tick) + Framer Motion width fill (`duration: 1, ease: 'easeOut'`).
9. **Hero Grid Spotlight Background (`.hero-grid-pattern` in `index.css`):**
   - `50px x 50px` subtle white grid lines (`rgba(255,255,255,0.04)`) over `#0A2947`, radial warm-brown spotlight (`::before`), and bottom gradient fade-out to `#ffffff` (`::after`, `250px` tall).
10. **Note on Legacy/External Utility Class Names in JSX:**
    - Some JSX files reference `animate__animated` (`PublicNavbar`, `HowItWorks`, `Register`) and Tailwind-style `animate-blink`, `animate-pulse`, `animate-bounce` (`StudentDashboard`, `AdminDashboard`, `QueueDashboard`, `StudentLiveQueue`), as well as `bg-success-light` / `bg-info-light` / `bg-danger-light` / `bg-warning-light` / `bg-secondary-light` / `hover-lift`. `animate.css` and Tailwind are **not** installed in `client/package.json` or defined in `index.css`, so if Claude AI extends or refactors styles, those keyframes/utility classes should either be added to `index.css` or replaced with Framer Motion / Bootstrap 5.3 `-subtle` classes.

---

## 3. Global Layouts & Shell Architecture

### 3.1 `PublicLayout` (`client/src/layouts/PublicLayout.jsx`)
Used for all public marketing pages and authentication routes:
- **Wrapper:** `<div className="d-flex flex-column min-vh-100">`
- **Top Bar:** `<PublicNavbar />` — fixed `80px` height (`z-index: 1050`), Deep Navy (`#0A2947`), darkens to `#071f37` on scroll (`> 50px`).
  - Left: Brand text `Hirovate` (`--public-secondary`).
  - Center (`d-none d-xl-flex`): `Home`, `How It Works`, `Events`, `Jobs`, `Features` hover/click dropdown (`Organization`, `Companies`, `Students`), `About`, `Contact`.
  - Right: If logged out -> `Log In` + pill CTA `Get Started`; if logged in -> avatar + name dropdown (`Dashboard`, `My Profile`, `Logout`).
  - Mobile (`< xl`): Slide-down `.mobile-menu` drawer at `top: 80px`.
- **Main Content:** `<main className="flex-grow-1"><Outlet /></main>`
- **Footer:** `<Footer />` — 5-column dark navy (`bg-public-dark`) grid: Logo & social icons, Useful Links, Help Resources, Get Started, Contact Office (`support@hirovate.com`, Bangalore).

### 3.2 `MainLayout` (`client/src/layouts/MainLayout.jsx` & `MainLayout.css`)
Used for all 4 authenticated panels (`/student/*`, `/recruiter/*`, `/admin/*`, `/organizer/*`), gated by `<AuthGuard allowedRoles={[...]} />`:
- **Viewport Shell:** `.main-layout` (`display: flex; height: 100vh; overflow: hidden; background-color: var(--bg-color)`).
- **Left `<Sidebar />` (`client/src/components/Sidebar.jsx`):**
  - Width: `260px` expanded, `80px` collapsed (`.sidebar.collapsed`).
  - Mobile (`<= 768px`): Fixed off-canvas (`left: -260px` -> `left: 0` via `.mobile-open`) with dark backdrop overlay (`z-index: 990`).
  - Header: Theme-aware logo (`/logo-light.png` / `/logo-dark.png`) + `Hirovate` (`Poppins`) + desktop collapse chevron toggle.
  - Scrollable `<nav className="sidebar-menu">`: Role-specific `NavLink` items with animated `activeSidebarIndicator`.
  - Footer: Red `Log Out` button (clears `localStorage` `token` and `user`, redirects to `/login`) + `Hirovate Platform v1.0`.
- **Right `.main-wrapper` (`flex: 1; display: flex; flex-direction: column; overflow: hidden`):**
  - **Top `<Navbar />` (`client/src/components/Navbar.jsx`):** `70px` height (`z-index: 900`), mobile menu button (`d-md-none`), pill search bar (`300px` wide, hidden on `<= 768px`), dark/light theme toggle (`FiSun`/`FiMoon`), notification bell with red dot indicator, user avatar (fetched from `/student/profile` or `/recruiter/profile` or UI Avatars fallback) + name & role label.
  - **Scrollable Content Area:** `<main className="main-content">` (`flex: 1; overflow-y: auto; padding: 2rem`).

### 3.3 Route Guards (`AuthGuard.jsx` & `GuestGuard.jsx`)
- **`AuthGuard`:** Checks `localStorage.getItem('token')` and `localStorage.getItem('user')`. Unauthenticated users redirect to `/login` with `state={{ from: location }}`. Role mismatch redirects to the user's own dashboard (`/admin/dashboard`, `/recruiter/dashboard`, `/organizer/dashboard`, `/student/dashboard`) with a toast error; invalid role clears storage.
- **`GuestGuard`:** Wraps `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`. Redirects already-authenticated `admin`, `company`, or `student` users to their dashboard. *(Note: `GuestGuard` currently does not explicitly check `role === 'organizer'` and clears storage if an unknown role hits a guest route — keep in mind if modifying `GuestGuard.jsx`.)*

---

## 4. Complete Panel-by-Panel Structure & Component Breakdown

### 4.1 Public Pages Panel (`/`)
All wrapped in `PublicLayout`:
1. **`/` (`Home.jsx`):**
   - *Hero:* `.hero-grid-pattern`, badge, Poppins `<h1>` ("Where Hiring Happens 10x Faster, Together"), dual CTAs (`Explore Events`, `Post a Job`), and interactive `<DashboardMockupPreview />` with 3 floating animated cards.
   - *Stats Bar:* 4 `<StatCounter />` columns (`150+` Organizations, `450+` Companies, `25,000+` Students, `1,200+` JobFests).
   - *Three Pillars (`bg-public-beige`):* 3 cards (`Host an Event`, `Hire Top Talent`, `Discover Opportunities`) linking to `/for-organizations`, `/for-companies`, `/for-students`.
   - *Feature Grid:* 6 `<FeatureCard />` items with mini visual widgets (`list`, `progress`, `chart`).
   - *Live Previews:* `Upcoming Live JobFests` (fetches `/student/jobfests/public-browse`, top 3 `<EventCard />`) and `Latest Standalone Opportunities` (fetches `/student/jobs/public-active`, top 3 `<JobCard />`).
   - *Social Proof & CTA:* `<LogoMarquee />`, `<TestimonialCarousel />`, and `<CTABanner />`.
2. **`/how-it-works` (`HowItWorks.jsx`):** Navy header banner, 3-pill role switcher (`For Organizations`, `For Companies`, `For Students`) animating a 4-step numbered card grid, plus split section explaining the Live Interview Queue Board.
3. **`/events` & `/events/:id` (`BrowseEvents.jsx`, `EventDetail.jsx`):** Public directory of `Live` JobFests and single-event detail page showing banner, schedule, venue, eligibility criteria, participating companies grid, and sticky registration CTA sidebar.
4. **`/jobs` & `/jobs/:id` (`BrowseJobs.jsx`, `JobDetail.jsx`):** Public active job board and job detail page with requirements, skill pills (`badge-public-sage`), and sticky `Apply Now` sidebar.
5. **`/for-organizations`, `/for-companies`, `/for-students`:** Role-focused landing pages with navy hero, 2x2 benefit cards (`bg-public-beige`), 4-step numbered walkthrough, and `<CTABanner />`.
6. **`/pricing` (`Pricing.jsx`):** Billing target toggle (`For Event Organizers` vs `For Companies Hiring`) displaying tiered plan cards (popular card highlighted with `2px solid var(--public-accent)` and `Most Popular` badge).
7. **`/about`, `/contact`, `/faqs`, `/testimonials`:** Informational pages (`FAQs.jsx` uses `<FAQAccordion />` with category pill tabs; `Testimonials.jsx` showcases stories).

### 4.2 Authentication Panel (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`)
- **`Login.jsx` & `Register.jsx`:** Centered split-card layout (`max-width: 950px` / `980px`, `rounded-4 shadow-lg`):
  - *Left Column (`col-lg-5`, `.hero-grid-pattern`, hidden below `lg`):* Hirovate brand, Unsplash campus photo, `"Empowering Next-Gen Talent"`, trust pill `"★ 70k+ students trust us"`.
  - *Right Column (`col-lg-7`, white):*
    - `Login.jsx`: Password vs OTP tab toggle (`OTP` shows disabled toast), Email + Password (with eye toggle), Remember me, Forgot Password link, default admin hint (`hirovateadmin@gmail.com / hirovate@123`).
    - `Register.jsx`: Two-step `AnimatePresence` flow — Subview A renders 3 clickable role cards (`Student Registration`, `College / Institution`, `Company Registration`) with feature tags; Subview B renders the role-specific sign-up form (`name`, `email`, `phone`, `password`, `confirmPassword`) leading to `/verify-otp?userId=...`.
- **`VerifyOTP.jsx`:** Centered single `.premium-card` with 6 individual numeric OTP input boxes (`50px x 60px`) with auto-advance and backspace focus handling.
- **`ForgotPassword.jsx` & `ResetPassword.jsx`:** Centered `.premium-card` forms for requesting and submitting password reset OTPs.

### 4.3 Student Panel (`/student/*`, `allowedRoles={['student']}`)
**Sidebar Menu (16 items):** Dashboard, JobFest Drives, Live Interview Queue, Profile, Resume Builder, Resume Analyzer, Companies, Job Openings, Applications, Attendance, Notifications, Events, Certificates, Feedback, Settings, Help & Support.

| Route | Component | UI Structure & Features |
| :--- | :--- | :--- |
| `/student/dashboard` | `StudentDashboard.jsx` | Skeleton loader -> Typewriter greeting -> Gradient Official Event Notice banner -> 4-col KPI grid (`Applied Companies`, `Upcoming Interviews`, `Resume Score`, `Events Attended`) -> `8/4` split: `AreaChart` (Activity Timeline) + `BarChart` (Skill Analytics) on left; Profile Completion progress bar & Upcoming Schedule on right. |
| `/student/jobfests` | `BrowseJobFests.jsx` | Directory grid of `Live` JobFests -> Enroll Modal (`course`, `graduationYear`, `cgpa`, `skills`, `interestTags`) -> Enrolled Event Dashboard with left pill nav (`Identity Pass / I-Card` featuring a printable blue-gradient QR card vs `Companies & Openings` with live search & one-click `Apply to Position`). |
| `/student/queue` | `StudentLiveQueue.jsx` | Real-time Socket.IO queue console: Large `#queuePosition` display, `aheadCount`, estimated wait time, venue, company host, animated striped progress bar, Interactive Voice Testing button, live notifications drawer, queue instructions panel, plus full-screen **Incoming Simulated Call Overlay** (`z-index: 1060`) with Web Audio API ringtone and Web Speech API (`speechSynthesis`) voice announcements on `turn_near` / `current`. |
| `/student/profile` | `StudentProfile.jsx` | Personal details, address, education history, skills, projects, social links, profile image/resume URLs, driving `profileCompletionPercentage`. |
| `/student/resume-builder` | `ResumeBuilder.jsx` | `7/5` split: Left accordion/cards for Summary, Work Experience, Academic Projects (dynamic add/remove); Right sticky live ATS resume document preview + PDF export trigger. |
| `/student/resume-analyzer` | `ResumeAnalyzer.jsx` | `6/6` split: Left upload dropzone (`.pdf/.docx/.doc/.txt`) or plain-text toggle + phased progress bar (`5% -> 100%`); Right animated circular SVG ATS score gauge, 4 animated breakdown progress bars, matched keyword pills, and AI recommendations. |
| `/student/companies`, `/companies/:id` | `CompanyListing.jsx`, `CompanyDetails.jsx` | Participating companies directory and company detail view. |
| `/student/jobs` | `Jobs.jsx` | Active standalone and drive job openings with filters and application submission. |
| `/student/applications` | `Applications.jsx` | Application tracker with status badges (`applied`, `shortlisted`, `interview_scheduled`, `selected`, `rejected`) and link to `/student/admit-card/:id`. |
| `/student/admit-card/:id` | `AdmitCard.jsx` | Print-ready (`window.print()`) card (`max-width: 800px`) with candidate details, QR code (`AdmitCard:<applicationId>`), 3-column schedule/venue tiles, and instructions. |
| `/student/attendance` | `Attendance.jsx` | 3-column layout: Overall attendance percentage ring, scannable `Student:<profileId>` QR code card, and verification logs list. |
| `/student/events`, `/certificates`, `/notifications`, `/feedback`, `/settings`, `/help` | Respective pages | Legacy event registration, certificate CRUD cards, notification inbox, feedback form, password/account settings, and help desk. |

### 4.4 Recruiter / Company Panel (`/recruiter/*`, `allowedRoles={['company']}`)
**Sidebar Menu (15 items):** Company Hub, JobFest Drives, Live Drive Queue, Company Profile, Job Openings, My Candidates, Interview Panel, Shortlisted Pool, Drive Attendance, Hiring Alerts, Hiring Reports, Placement Events, Feedback Reports, Preferences, Get Help.

| Route | Component | UI Structure & Features |
| :--- | :--- | :--- |
| `/recruiter/dashboard` | `RecruiterDashboard.jsx` | Typewriter greeting -> Amber Event Period Verification banner -> 4-col Bento KPI cards (`Active Jobs`, `Total Applicants`, `Shortlisted Pool`, `Interviews Booked`) -> `8/4` split: `AreaChart` (`Daily Traffic Funnel`) + `Interview Attendance Yield` summary card. |
| `/recruiter/jobfests` | `BrowseJobFests.jsx` | Toggle between `Browse Drives` (`Live` JobFests) and `My Applications` tracker table. Clicking a drive opens a `6/6` split: Left event details, eligibility, and organizer offerings; Right Participation Application Form (`reason`, dynamic `rolesOffered` rows with title/package/vacancies, verification doc upload). |
| `/recruiter/queue` | `QueueDashboard.jsx` | Job selector dropdown -> Empty state (`Venue` input + `Start Live Placement Drive`) or Active Queue `8/4` workspace: Live Interview card (`Complete & Call Next`, `Mark Absent`, `Pause/Resume Line`), 3 mini KPI cards (`Remaining Queue`, `Completed`, `Completion Ratio`), sortable `Live Placement Drive Lineup` table (`Delay` button on position `#1`), and right Dossier Details card. |
| `/recruiter/profile` | `CompanyProfileSetup.jsx` | Company info, logo, industry, website, hiring roles, and multi-day `attendanceTimings` configurator (validated against global system event dates). |
| `/recruiter/jobs` | `JobManagement.jsx` | Global `Company Closed (End Drive)` toggle + `Post Job opening` modal (`80vh`/`70vh` scroll) inheriting `attendanceTimings` + 2-column job card grid with per-job `Interview Active / Closed` switch (closed jobs rendered grayscale/dashed). |
| `/recruiter/applicants`, `/interviews`, `/shortlisted`, `/attendance`, `/reports`, `/events`, `/notifications`, `/feedback`, `/settings`, `/help` | Respective pages | Candidate ATS pipeline (status updates triggering student notifications), interview round scheduler, shortlisted pool, drive attendance, analytics, event participation, alerts, platform feedback, preferences, and help. |

### 4.5 Organizer Panel (`/organizer/*`, `allowedRoles={['organizer']}`)
**Dynamic Sidebar (`Sidebar.jsx`):**
- When `organizerStatus !== 'approved'` (stored in `localStorage`): 2 items (`Application Status`, `Org Settings`).
- When `organizerStatus === 'approved'`: 3 items (`Dashboard Hub`, `My JobFests`, `Org Settings`).

| Route | Component | UI Structure & Features |
| :--- | :--- | :--- |
| `/organizer/dashboard` | `OrganizerDashboard.jsx` | **3 Conditional States:**<br>1. **Incomplete Profile (`!profile?.description`):** Renders `<CompleteProfileWizard />` — 4-step animated wizard (`1. Organization Details` + logo `<1MB`, `2. Address & Verification Document`, `3. Authorized Representative Details`, `4. Hosting Intent Declaration`) with progress bar.<br>2. **Pre-Approval Locked (`status !== 'approved'`):** Status banner (`pending` warning / `more_info` info + Modify button / `rejected` danger) + `"What Happens Next?"` card + read-only 3-card Submitted Profile Summary.<br>3. **Approved Dashboard:** Typewriter welcome + `Create New JobFest` pill CTA + 4 KPI cards (`Active JobFests`, `Participating Companies`, `Students Registered`, `Interviews Today`) + 2-column `Quick Actions` & `Recent Activity Feed`. |
| `/organizer/jobfests` | `MyJobFests.jsx` & `CreateJobFestWizard.jsx` | **3 Views:**<br>1. **List View:** Status filter (`All`, `Draft`, `Pending Approval`, `Live`, `Completed`, `Cancelled`) + 3-col JobFest cards.<br>2. **5-Step Creation/Edit Wizard (`CreateJobFestWizard.jsx`):** `1. Details` -> `2. Venue & Date` -> `3. Eligibility & Capacity` -> `4. Companies & Fees/Offerings` -> `5. Preview` (`Save Draft` or `Submit for Admin Approval`).<br>3. **Event Management Detail View (6 Tabs):** `General Info`, `Recruiter Applications` (Approve/Decline with reason), `Approved Recruiters` (queue status + Remove), `Student Registry` (search + CSV export), `Live Queue Monitor` (3-col live room cards), `Analytics Reports` (`LineChart` registration trend, `PieChart` industry mix, 4-metric funnel yield). |
| `/organizer/settings` | `OrganizerProfileSettings.jsx` | Edit organization profile, team members, and verification documents (resubmission resets `more_info` -> `pending`). |

### 4.6 Super Admin Panel (`/admin/*`, `allowedRoles={['admin']}`)
**Sidebar Menu (16 items):** Overview Control, Host Organizations, JobFest Approvals, Students Desk, Recruiters Desk, Company Listings, Posted Vacancies, Central ATS, Check-in Monitor, Placement Drives, Alert Broadcasts, Ratings & Comments, Placements Yield, System Options, Activity Log, Developer Help.

| Route | Component | UI Structure & Features |
| :--- | :--- | :--- |
| `/admin/dashboard` | `AdminDashboard.jsx` | Typewriter greeting + pulsing red `Action Needed: N Pending` badge -> 4 KPI cards (`Registered Students`, `Hiring Recruiters`, `Mapped Vacancies`, `Drive Bookings`) -> `8/4` split: `AreaChart` (`Campus Activity Funnel`) + `Approvals Required` quick-approve list for pending recruiters. |
| `/admin/organizers` | `OrganizerManagement.jsx` | Master-detail `5/7` split (`col-12` when none selected): Left filterable Hosts Registry (`pending`, `approved`, `rejected`, `more_info`, `All`); Right sticky review panel with Organization Profile, Authorized Representative, Declaration of Intent, downloadable doc, Admin Note textarea, and `Request Info` / `Reject` / `Approve Account` actions. |
| `/admin/jobfests` | `JobFestApprovals.jsx` | Master-detail `5/7` split: Left filterable Drives Queue (`Pending Approval`, `Live`, `Cancelled`, `All`); Right sticky review panel showing description, schedule/venue, eligibility, capacity/fees, banner preview, Moderation Notes textarea, and `Decline / Cancel` or `Approve & Publish` (`status: 'Live'`). |
| `/admin/settings` | `SystemSettings.jsx` | `8/4` split: Global `hirovate_dates` form (`eventName`, `organizer`, `startDate`, `endDate`) + Active Config Status summary card that governs global recruiter attendance & slot dates. |
| `/admin/students`, `/recruiters`, `/companies`, `/jobs`, `/applications`, `/attendance`, `/events`, `/notifications`, `/feedback`, `/reports`, `/logs`, `/help` | Respective pages | Platform-wide moderation: student course/grade overrides, user status toggles (`approved`/`rejected`/`blocked`), company/job/application/slot oversight, global activity audit log (`ActivityLog`), feedback review, broadcasts, and yield reports. |

---

## 5. Backend Data Models & Relationships (`server/models/`)

1. **`User`:** `name`, `email` (unique), `password` (bcrypt hashed, `select: false`), `phone`, `role` (`student | company | admin | organizer`), `status` (`pending | approved | rejected | blocked`), `isVerified`, `verifyOtp`, `verifyOtpExpire`, `resetPasswordOtp`, `resetPasswordExpire`.
   - *Seeded Super Admin (`server/utils/seeder.js`):* `hirovateadmin@gmail.com` / `hirovate@123` (auto-created on startup if missing).
2. **`StudentProfile`:** `user` -> `User`, academic fields (`university`, `degree`, `graduationYear`, `cgpa`, `courseName`, `courseGrade` [admin-locked on student update], `educations[]`), `skills[]`, `projects[]`, `certifications[]`, `achievements[]`, personal & `addressDetails`, `socialLinks`, `profileImageUrl`, `resumeUrl`, `resumeScore`, `profileCompletionPercentage`, `qrCodeUrl`, `attendanceRecords[]`.
3. **`CompanyProfile`:** `user` -> `User`, `companyName`, `description`, `industry`, `location`, `website`, `logoUrl`, `hiringRoles[]`, `attendanceTimings[]` (`date`, `startTime`, `endTime`, `attending`), `status` (`active | inactive | hiring_closed`).
4. **`Organizer`:** `user` -> `User`, `orgName`, `orgType` (8 institution enums), `yearEstablished`, `website`, `logoUrl`, `address`, `registrationNumber`, `verificationDocUrl`, `description`, `representative` (`fullName`, `designation`, `email`, `phone`, `idProofUrl`), `intent` (`why`, `organizedBefore`, `pastExperience`, `expectedStudents`, `expectedCompanies`), `teamMembers[]`, `status` (`pending | approved | rejected | more_info`), `moreInfoNote`.
5. **`JobFest`:** `organizer` -> `User`, `title`, `description`, `category`, `coverBannerUrl`, `venueName`, `address`, `city`, `state`, `mode` (`In-person | Hybrid | Virtual`), `startDate`, `endDate`, `timeSlots[]`, `eligibility` (`courses[]`, `years[]`, `minCriteria`), `capacity` (`maxStudents`, `maxCompanies`), `companySettings` (`deadline`, `feeAmount`, `paymentTerms`, `offerings[]`), `status` (`Draft | Pending Approval | Live | Completed | Cancelled`), `approvalNotes`.
6. **`JobFestCompanyApplication`:** `jobFest` -> `JobFest`, `company` -> `CompanyProfile`, `recruiter` -> `User`, `rolesOffered[]`, `reason`, `verificationDocsUrl`, `status` (`pending | approved | rejected | more_info`), `rejectionReason`. Unique compound index on `(jobFest, company)`.
7. **`JobFestStudentRegistration`:** `jobFest` -> `JobFest`, `student` -> `User`, `registrationDate`, `interestTags[]`, `course`, `graduationYear`, `cgpa`, `skills[]`. Unique compound index on `(jobFest, student)`.
8. **`Job`:** `company` -> `CompanyProfile`, `title`, `role`, `salaryPackage`, `experienceRequired`, `skillsRequired[]`, `eligibilityCriteria`, `location`, `workMode` (`on-site | remote | hybrid`), `deadline`, `openings`, `rounds[]`, `status` (`active | closed | draft | upcoming`), `availability[]`, optional `jobFestId` -> `JobFest`.
9. **`Application`:** `student` -> `User`, `company` -> `CompanyProfile`, `slot` -> `Slot`, `job` -> `Job`, `status` (`applied | shortlisted | interview_scheduled | selected | rejected`), `admitCardUrl`, optional `jobFestId` -> `JobFest`. Unique compound index on `(student, job)`.
10. **`Slot` & `Interview`:** Time-slot capacity reservations and scheduled interview rounds.
11. **`InterviewQueue` & `QueueParticipant`:**
    - `InterviewQueue`: `company`, `job`, `recruiter`, `queueStatus` (`active | paused | completed`), `currentCandidate` -> `QueueParticipant`, `queueOrder[]`, `estimatedWaitTime`, `venue`, optional `jobFestId`.
    - `QueueParticipant`: `queue`, `student`, `studentProfile`, `queuePosition`, `interviewStatus` (`waiting | turn_near | current | completed | absent`), `notificationStatus`, `callStatus`, `emailStatus`.
12. **Supporting Models:** `Notification`, `InterviewNotification`, `CallLog`, `Event` (legacy single-event model), `Feedback`, `ActivityLog`, `SystemSetting` (`key: 'hirovate_dates'`).

---

## 6. End-to-End Platform Workflows

### Workflow A: Registration, OTP Verification & Role Gating
1. User selects role on `/register` (`student`, `organizer`, or `company`) and submits `POST /api/auth/register`.
2. Backend creates `User` with `status: 'pending'`, generates a 6-digit SHA-256 hashed OTP (10-minute expiry), logs it to console, and dispatches via `sendEmail` + `sendSMS` (mocked to console if Gmail/Twilio env vars are placeholders).
3. User enters OTP on `/verify-otp` (`POST /api/auth/verify-otp`).
4. Upon verification:
   - `isVerified = true`
   - **`student` & `organizer`:** `user.status` is immediately set to `'approved'` so they can log in right away (organizers still remain gated at the profile-verification level before creating JobFests).
   - **`company` (recruiter):** `user.status` remains `'pending'` until Super Admin approves them on `/admin/dashboard` or `/admin/recruiters` (`PUT /api/admin/users/:id/status`).
   - Corresponding profile document (`StudentProfile`, `CompanyProfile`, or `Organizer`) is auto-created.
5. `POST /api/auth/login` validates credentials, `isVerified`, and `user.status === 'approved'`, returning a 30-day JWT + user summary. Password recovery uses `/forgot-password` -> `/reset-password` via email OTP.

### Workflow B: Organizer Onboarding & JobFest Creation Lifecycle
1. **Profile Setup:** Approved-user `organizer` logs into `/organizer/dashboard`. If `profile.description` is empty, `<CompleteProfileWizard />` blocks the dashboard until all 4 steps are submitted (`PUT /api/organizer/profile`).
2. **Pre-Approval Lock:** Until `Organizer.status === 'approved'`, `/organizer/dashboard` displays a locked Verification Center screen (`pending`, `more_info`, or `rejected`).
3. **Super Admin Vetting:** Admin opens `/admin/organizers` (`GET /api/admin/organizers`), inspects documents/intent, and executes `PUT /api/admin/organizers/:id/status` -> `approved`, `rejected`, or `more_info` (with `note`). Updating Organizer status also syncs `User.status` and writes an `ActivityLog`.
4. **JobFest Creation:** Once approved, Organizer opens `/organizer/jobfests` -> `<CreateJobFestWizard />` (5 steps) -> saves as `Draft` or submits as `Pending Approval` (`POST /api/organizer/jobfests`).
5. **Super Admin JobFest Publishing:** Admin opens `/admin/jobfests` (`GET /api/admin/jobfests`), reviews event details, and clicks `Approve & Publish` (`PUT /api/admin/jobfests/:id/status` -> `status: 'Live'`), sending a `Notification` to the organizer and making the JobFest visible across public `/events`, recruiter `/recruiter/jobfests`, and student `/student/jobfests`.

### Workflow C: Recruiter Participation & Job Posting
There are **two hiring paths**:
1. **JobFest Drive Path:**
   - Recruiter browses `Live` JobFests at `/recruiter/jobfests` (`GET /api/recruiter/jobfests/browse`).
   - Submits participation application with `rolesOffered[]`, `reason`, and verification doc (`POST /api/recruiter/jobfests/apply` -> creates `JobFestCompanyApplication` with `status: 'pending'`).
   - Organizer reviews under `Recruiter Applications` tab in `/organizer/jobfests` (`PUT /api/organizer/applications/:appId/status` -> `approved` or `rejected`), notifying the recruiter. Organizers can also remove approved companies (`PUT /api/organizer/applications/:appId/remove`).
2. **Standalone / Job Management Path:**
   - Recruiter configures `CompanyProfile` and multi-day `attendanceTimings` in `/recruiter/profile` (synced against `/api/settings` `hirovate_dates`).
   - Recruiter creates/edits jobs in `/recruiter/jobs` (`POST /api/recruiter/jobs`). Backend validates that any job `availability` timings fall strictly within `company.attendanceTimings` for attending days.
   - Recruiter can close individual jobs (`status: 'closed'`) or close the entire company drive (`PUT /api/recruiter/toggle-status` -> `hiring_closed`, closing all jobs).

### Workflow D: Student Discovery, JobFest Enrollment, I-Card & Job Application
1. **JobFest Enrollment:** Student browses `Live` JobFests at `/student/jobfests` (`GET /api/student/jobfests/browse`), clicks `Enroll in JobFest`, and submits `course`, `graduationYear`, `cgpa`, `skills`, `interestTags` (`POST /api/student/jobfests/:id/register`). Backend enforces `status === 'Live'`, `capacity.maxStudents`, and unique `(jobFest, student)`.
2. **Enrolled Event Workspace:** Once enrolled, student unlocks:
   - **Identity Pass / I-Card:** Blue gradient card with QR code (`JOBFEST-<jobFestId>-<studentId>`) and one-click print view.
   - **Companies & Openings:** Views approved participating companies (`GET /api/student/jobfests/:id/companies`) and JobFest-scoped jobs (`GET /api/student/jobfests/:id/jobs`), and applies (`POST /api/student/applications` with `{ jobId }`).
3. **Standalone Applications & Admit Card:** Students can also apply to general active jobs (`/student/jobs`), analyze resumes (`/student/resume-analyzer` -> updates `StudentProfile.resumeScore`), manage certificates, track applications (`/student/applications`), and open printable/QR Admit Cards (`/student/admit-card/:id` or server PDF stream `GET /api/features/admit-card/:applicationId`).
4. **Recruiter ATS Review:** Recruiter updates application statuses on `/recruiter/applicants` (`PUT /api/recruiter/applicants/:id/status` -> `applied | shortlisted | interview_scheduled | selected | rejected`), automatically generating student `Notification` entries.

### Workflow E: Real-Time Live Interview Queue & AI Voice Call Alerts (Socket.IO)
This is a core signature workflow connecting **Recruiter**, **Student**, and **Organizer**:
1. **Session Initialization (Recruiter `/recruiter/queue`):**
   - Recruiter selects a `Job` and `venue`, then clicks `Start Live Placement Drive` (`POST /api/queue/start`).
   - Backend creates/reactivates `InterviewQueue` (`queueStatus: 'active'`), clears prior `QueueParticipant` rows, enrolls every `Application` for `(jobId, companyId)` in sequential `queuePosition` (`1..N`) with `interviewStatus: 'waiting'`, sets `estimatedWaitTime = N * 15` minutes, logs `queue_start` `InterviewNotification`s, and emits `io.emit('queue_updated', { companyId, jobId })`.
2. **Calling Next Candidate (`POST /api/queue/next`):**
   - Marks previous `currentCandidate` as `completed` (`queuePosition: 0`).
   - If waiting list is empty, marks queue `completed`.
   - Promotes `waitingList[0]` to `interviewStatus: 'current'` (`queuePosition: 0`), assigns `queue.currentCandidate`, creates a `CallLog`, sends a `Turn Arrived` email + `turn_arrived` `InterviewNotification`.
   - Re-indexes remaining candidates `1..M`; candidate at `index === 1` becomes `turn_near` and receives a `Turn Coming Soon` email + `turn_near` `InterviewNotification`.
   - Updates `estimatedWaitTime = remaining.length * 15` and broadcasts `queue_updated` via Socket.IO.
3. **Queue Controls:**
   - **Delay (`POST /api/queue/skip`):** Swaps `waiting[0]` and `waiting[1]` positions & `turn_near` status.
   - **Mark Absent (`POST /api/queue/absent`):** Marks `currentCandidate` as `absent`, logs `missed` notification, clears `currentCandidate`, broadcasts `queue_updated`.
   - **Pause/Resume (`PUT /api/queue/toggle`):** Toggles `queueStatus` between `'active'` and `'paused'`.
4. **Student Live Tracker & Voice Call Simulator (`/student/queue`):**
   - Listens to `socket.on('queue_updated')` and re-fetches `GET /api/queue/student` + `GET /api/queue/notifications`.
   - When `participant.interviewStatus` transitions to `'turn_near'` or `'current'`, triggers the **Incoming Call Overlay**: plays a 440Hz Web Audio API oscillator ringtone and, on accept, speaks the turn announcement aloud via `window.speechSynthesis`.
5. **Organizer Queue Monitor (`/organizer/jobfests` -> `Live Queue Monitor` tab):**
   - Calls `GET /api/organizer/jobfests/:jobFestId/queue-monitor` to inspect all active company interview rooms, current candidates, waiting/completed/absent counts, and wait times for that JobFest.

---

## 7. API Route Map Summary (`server/index.js`)

| Prefix | Route File | Access Scope |
| :--- | :--- | :--- |
| `/api/auth` | `authRoutes.js` | Public (`register`, `verify-otp`, `login`, `forgot-password`, `reset-password`) & Private (`me`) |
| `/api/student` | `studentRoutes.js` | Public (`jobfests/public-browse`, `jobs/public-active`, `jobfests/public/:id`, `jobs/public/:id`, `jobfests/public/:id/companies`) & Private `student` |
| `/api/companies` | `companyRoutes.js` | Private `student` |
| `/api/recruiter` | `recruiterRoutes.js` | Private `company` |
| `/api/organizer` | `organizerRoutes.js` | Private `organizer` |
| `/api/admin` | `adminRoutes.js` | Private `admin` |
| `/api/queue` | `queueRoutes.js` | Private (authenticated `company` & `student`) |
| `/api/features` | `featureRoutes.js` | Private (`admit-card/:applicationId` PDF stream, `notify` for `admin`/`company`) |
| `/api/settings` | Inline in `server/index.js` | Public GET returning `hirovate_dates` from `SystemSetting` |

---

## 8. Key Configuration & Developer Notes
- **API Base URL (`client/src/services/api.js` & `socket.js`):** Dynamically points to `http://${window.location.hostname}:5000/api` (and `:5000` for Socket.IO).
- **401 Handling:** Axios response interceptor automatically clears `token` and `user` from `localStorage`, redirects to `/login`, and shows `"Session expired. Please login again."`.
- **Upload Limits:** Express JSON body limit is `10mb`; client-side wizards (`CompleteProfileWizard`, `CreateJobFestWizard`, `BrowseJobFests`) enforce `< 1MB` base64 Data URL uploads for logos, banners, and verification documents.
- **Seeded Admin Credentials:** `hirovateadmin@gmail.com` / `hirovate@123` (seeded automatically on DB connect by `server/utils/seeder.js`).
