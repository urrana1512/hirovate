<div align="center">

# Hirovate — Campus Placement & JobFest Orchestration Platform

**A full-stack, real-time recruitment events and placement management ecosystem connecting Institutions (Organizers), Hiring Companies (Recruiters), Graduates (Students), and Platform Administrators.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Express-5.2-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=flat-square&logo=socketdotio&logoColor=white)](https://socket.io/)

</div>

---

## Overview

**Hirovate** streamlines multi-company campus placement drives (**JobFests**) as well as standalone off-campus recruitment. From institutional onboarding and JobFest approvals to QR identity passes, ATS resume compliance scanning, and **real-time WebSocket interview queues with voice turn announcements**, every stakeholder operates from a dedicated role-based workspace.

---

## Key Features

### Four Dedicated Role Workspaces
| Role | Route Prefix | Core Capabilities |
| :--- | :--- | :--- |
| **Student** | `/student/*` | JobFest enrollment & QR I-Card passes, Live Interview Queue with voice turn alerts, AI ATS Resume Analyzer & Resume Builder, Job/Company discovery, Application tracker, Printable QR Admit Cards, Attendance & Certificates |
| **Recruiter / Company** | `/recruiter/*` | Apply to Live JobFests or post standalone openings, multi-day attendance window validation, Candidate ATS screening (`applied` → `shortlisted` → `selected`/`rejected`), Live Drive Queue controller, Slot & Interview management, Hiring yield analytics |
| **Organizer (Institution)** | `/organizer/*` | 4-step verification wizard, 5-step JobFest creation/edit wizard, Recruiter participation approvals, Student registry with CSV export, Live multi-room Queue Monitor, Recharts event analytics |
| **Super Admin** | `/admin/*` | Platform KPI control center, Organizer & JobFest approval queues, Recruiter/Student credential moderation, Global event schedule configuration, Activity audit logs, Placement yield analytics |

### Signature Platform Capabilities
- **Real-Time Live Interview Queue (`Socket.IO` + Web Speech API):** Recruiters start live drives, advance candidates (`Complete & Call Next`), delay (`Skip`), mark absent, or pause/resume queues. Students watch their live queue position and wait timer update without refreshing, and receive simulated incoming voice-call alerts (`window.speechSynthesis` + Web Audio API) when their turn is near (`#1`) or active (`#0`).
- **Dual-Theme SaaS Design System:** Complete **Dark Mode** (`#090B0E` / `#14181E` / `#B8F36B`) and **Light Mode** (`#F5F6F8` / `#FFFFFF` / `#527F25`) with flash-free theme persistence, OS preference detection, theme-synchronized Recharts palettes, and responsive off-canvas mobile navigation.
- **QR Passes & PDF Admit Cards:** Dynamic QR code generation for student check-ins, JobFest I-Cards, and downloadable PDF admit cards (`pdfkit` + `qrcode`).
- **OTP-Verified Onboarding & RBAC:** JWT authentication with role-scoped Express middleware (`protect`, `authorize`), email/SMS OTP verification (`nodemailer` / `twilio` with console fallback in dev), and password recovery.

---

## Tech Stack

### Frontend (`client/`)
- **Core:** React 19, Vite 8, React Router 7
- **UI & Styling:** Bootstrap 5.3, React Bootstrap, modular CSS custom-property design system (`design-tokens.css`, `themes.css`, `typography.css`, `global.css`, `components.css`, `responsive.css`)
- **Motion & Data Viz:** Framer Motion 12, Recharts 3, React Icons (`react-icons/fi`)
- **Networking & State:** Axios (with JWT request/401 interceptors), TanStack React Query 5, Socket.IO Client 4, React Toastify

### Backend (`server/`)
- **Core:** Node.js, Express 5, HTTP + Socket.IO 4
- **Database:** MongoDB with Mongoose 9
- **Security & Utilities:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `morgan`, `pdfkit`, `qrcode`, `nodemailer`, `twilio`, `multer`, `cloudinary`

---

## Project Structure

```text
JobFest/
├── client/                         # React + Vite frontend
│   ├── index.html                  # Flash-free theme boot + Google Fonts
│   └── src/
│       ├── components/
│       │   ├── common/             # Shared SaaS primitives (StatCard, DataTable, StatusBadge, etc.)
│       │   ├── public/             # Public landing cards, marquee, carousel, mockup preview
│       │   ├── AuthGuard.jsx       # Role-based route protection
│       │   ├── GuestGuard.jsx      # Redirects authenticated sessions
│       │   ├── Navbar.jsx          # Top bar with breadcrumbs, search, notifications & theme toggle
│       │   ├── PublicNavbar.jsx    # Public site navigation & theme switcher
│       │   ├── Sidebar.jsx         # Collapsible grouped role navigation
│       │   └── Footer.jsx          # Public site footer
│       ├── context/                # ThemeContext + useTheme hook
│       ├── layouts/                # MainLayout (App Shell) & PublicLayout
│       ├── pages/
│       │   ├── admin/              # Super Admin control panels
│       │   ├── auth/               # Login, Register, VerifyOTP, Forgot/Reset Password
│       │   ├── organizer/          # Organizer dashboard, wizards & 6-tab JobFest manager
│       │   ├── public/             # Marketing pages, public Events & Jobs directories
│       │   ├── recruiter/          # Recruiter hub, ATS, live queue & JobFest applications
│       │   └── student/            # Student hub, live queue, resume tools, I-Card & admit card
│       ├── services/               # Axios API client & Socket.IO client
│       └── styles/                 # Centralized design tokens, dual themes & responsive rules
├── server/                         # Express + MongoDB + Socket.IO backend
│   ├── controllers/                # Route handlers per domain
│   ├── middleware/                 # JWT protect & role authorization
│   ├── models/                     # Mongoose schemas (User, JobFest, InterviewQueue, etc.)
│   ├── routes/                     # REST endpoints (/api/auth, /api/student, /api/recruiter, etc.)
│   ├── utils/                      # Admin seeder, PDF/QR generators, Email/SMS service
│   └── index.js                    # Express app, MongoDB connection & Socket.IO server
├── HIROVATE_UI_AND_WORKFLOW_GUIDE.md
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18.x`
- **MongoDB** running locally (`mongodb://localhost:27017/hirovate`) or a MongoDB Atlas connection string

### 1. Clone the Repository
```bash
git clone https://github.com/urrana1512/hirovate.git
cd hirovate
```

### 2. Configure & Start the Backend (`server/`)
```bash
cd server
npm install
```

Create a `.env` file in `server/` (see `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hirovate
JWT_SECRET=your_jwt_secret_key_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_phone
```
> **Note:** In development, if Gmail or Twilio credentials are left as placeholders, OTPs and notifications are safely logged to the server console without crashing.

Start the backend server:
```bash
npx nodemon index.js
```
On first database connection, `server/utils/seeder.js` automatically seeds the Super Admin account if not already present.

### 3. Configure & Start the Frontend (`client/`)
```bash
cd ../client
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173` and connects to the backend at `http://<hostname>:5000`.

### Production Build
```bash
cd client
npm run build
```

---

## API Endpoints Summary

| Base Route | Description | Access |
| :--- | :--- | :--- |
| `/api/auth` | Registration, OTP verification, Login, Password reset, Current user | Public / Authenticated |
| `/api/student` | Public JobFest/Job browse + Student profile, applications, ATS scan, JobFests | Public / `student` |
| `/api/companies` | Verified hiring companies directory | `student` |
| `/api/recruiter` | Company profile, Jobs, Slots, Applicants ATS, Interviews, JobFest applications | `company` |
| `/api/organizer` | Organization profile, JobFest CRUD, Company approvals, Student registry, Queue monitor | `organizer` |
| `/api/admin` | Platform stats, User/Organizer/JobFest moderation, System settings, Audit logs | `admin` |
| `/api/queue` | Live queue start, next, skip, absent, pause/resume & real-time state | `company` / `student` |
| `/api/features` | PDF Admit Card download & notification dispatch | Authenticated |
| `/api/settings` | Global event date & branding settings | Public `GET` |

---

## Documentation
For a detailed breakdown of the frontend UI tokens, component structure, database schemas, and end-to-end user workflows, see [HIROVATE_UI_AND_WORKFLOW_GUIDE.md](./HIROVATE_UI_AND_WORKFLOW_GUIDE.md).
