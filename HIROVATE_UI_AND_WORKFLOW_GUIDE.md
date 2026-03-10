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
