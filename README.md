<div align="center">

# EvacReady Mati

### **Be Prepared. Stay Safe. Stay Informed.**

**Responsive Disaster Preparedness, Evacuation Center Monitoring, Affected-Area Reporting & Essential Resource Mapping Platform for Mati City, Davao Oriental, Philippines**

[![React](https://img.shields.io/badge/React-18.3-123047?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-123047?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-123047?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-123047?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_&_RLS-123047?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-123047?style=for-the-badge&logo=leaflet&logoColor=199900)](https://leafletjs.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-123047?style=for-the-badge&logo=vercel&logoColor=FFFFFF)](https://vercel.com/)

[Live Demo (Vercel)](#live-deployment) • [Key Features](#key-features) • [Architecture](#system-architecture) • [Database & RLS](#database--security-design) • [Local Setup](#local-development-setup) • [Documentation](docs/DATABASE_DOCUMENTATION.md)

</div>

---

> **Important Disclaimer:** EvacReady Mati is an emergency preparedness and community information platform. It **does not replace official emergency services** or advisories from the Mati City CDRRMO, PAGASA, PHIVOLCS, or other authorized government agencies. Seed records in [`supabase/seed.sql`](supabase/seed.sql) are clearly labeled sample data (`is_sample = true`) for development and demonstration.

---

## Project Overview

During severe weather, flooding, landslides, or storm surges in **Mati City, Davao Oriental**, residents and local response teams need fast, reliable visibility into shelter availability, hazard zones, and essential supplies.

**EvacReady Mati** centralizes disaster information into a single, mobile-first web application powered by **React + Vite + TypeScript**, **Leaflet / OpenStreetMap**, and **Supabase (PostgreSQL + Auth + Storage + Row Level Security)**:

- **Find available evacuation centers** with real-time capacity, occupancy progress bars, and remaining open slots.
- **Locate essential food and drinking water** (groceries, public markets, sari-sari stores, food suppliers, water-refilling stations).
- **Monitor reported affected areas** with color-coded hazard severity polygons (High, Moderate, Low, Unverified).
- **Submit & track community incident reports** with interactive map pin-drop coordinates and private photo uploads.
- **Manage city-wide operations** through a dedicated Admin portal with live KPI analytics, relief inventory transactions, emergency announcements, and automatic audit logs.

---

## Live Deployment

| Resource | Link |
|---|---|
| **Production App (Vercel)** | `https://your-evacready-mati.vercel.app` *(update after Vercel deployment)* |
| **GitHub Repository** | https://github.com/jessamaeelesio8-hub/evacready-mati |
| **Database & ERD Docs** | [`docs/DATABASE_DOCUMENTATION.md`](docs/DATABASE_DOCUMENTATION.md) |
| **Deployment & Defense Guide** | [`docs/DEPLOY_AND_DEFENSE_GUIDE.html`](docs/DEPLOY_AND_DEFENSE_GUIDE.html) |

### Demo Accounts (for Evaluation)

> Replace with your active test credentials before submission. Public registration always creates **Standard User** accounts; Admin accounts are provisioned securely in Supabase.

| Role | Route | Email | Password |
|---|---|---|---|
| **Admin** | `/admin` | `admin@gmail.com` | *(configured in Supabase Auth)* |
| **Standard User** | `/app` | *(register via `/register`)* | *(user-defined)* |

---

## Key Features

The platform enforces **strictly two user roles** (`admin` and `standard_user`) on both the frontend routing layer and PostgreSQL Row Level Security.

### Public Visitor Experience (No Login Required)
- **Public Landing Page (`/`)** — Hero with live Leaflet map preview, live emergency resource counters, 6 platform feature highlights, 3-step How It Works, About Mati City section, and official disclaimer.
- **Public Disaster Map (`/map`)** — Full interactive OpenStreetMap view with layer toggles, search, barangay filtering, and Map/List view switching.
- **Authentication (`/login`, `/register`, `/forgot-password`, `/reset-password`)** — Supabase Auth with Zod validation, password visibility toggle, and automatic role-based redirection.

### Admin Interface (`/admin/*`)
| Module | Capabilities |
|---|---|
| **Response Dashboard** | 6 live KPI cards from `dashboard_summary()` RPC, urgent alert banner, interactive map preview, emergency announcements, recent reports, Recharts analytics (Resource Availability & Hazard Breakdown), and recent activity feed. |
| **Disaster Map** | Multi-layer Leaflet map (Evacuation Centers, Affected Areas + GeoJSON polygons, Food Stores, Water Stations, Relief Resources, Community Reports), search, barangay/category filters, GPS locate, and desktop side panel / mobile bottom sheet. |
| **Evacuation Centers** | Full CRUD with interactive map coordinate picker, occupancy ≤ capacity validation (client + DB CHECK constraint), occupancy progress bars, and delete confirmation modal. |
| **Food & Water Locations** | Full CRUD across 6 categories with M:N product availability mapping (`store_products`). |
| **Affected Areas** | Full CRUD for flooding, landslide, road damage, strong winds, and storm surge zones with severity, verification status, and disaster event linkage. |
| **Disaster Events** | Active, monitoring, and past event tracking with M:N affected barangay tagging (`event_barangays`). |
| **Relief Resources** | 3-tab inventory suite: Center Inventory (`v_center_supply_status` SQL View), Supply Catalog CRUD, and trigger-backed Stock-In / Stock-Out / Adjustment transactions. |
| **Community Reports** | Triage queue with signed private image previews, map coordinates, Quick Verify / Reject / Resolve actions, admin notes, and automatic status history. |
| **Announcements** | Publish Urgent Emergency Alerts, Evacuation Notices, Weather Warnings, and Relief Distribution schedules (city-wide or per barangay) with optional expiration dates. |
| **Activity Logs** | Automatic audit trail populated by PostgreSQL triggers whenever Admins create, update, change status, or delete records. |

### Standard User Interface (`/app/*`)
- **Community Home** — Personalized greeting, active emergency alert banner, interactive map preview, live summary cards, and one-tap Quick Actions.
- **Disaster Map** — Full interactive map with layer toggles, search, barangay filter, and responsive detail panels / mobile bottom sheets.
- **Evacuation Center Discovery & Food/Water Locator** — Searchable, filterable cards showing open slots, operating status, available products, and contact info.
- **Affected Areas Monitor** — High-risk hazard zones visually highlighted with verification badges.
- **Report an Incident** — Guided form with click-to-pin map coordinates and private image upload (`report-images` bucket; JPG/PNG/WebP ≤ 5 MB).
- **My Reports** — Private tracker showing only the signed-in user's submitted reports (enforced by RLS) with full status history timeline.
- **Announcements & Profile** — Published alerts feed + edit profile, barangay, and password management.

---

## Responsive Design & PWA Support

Designed from a multi-viewport **Figma Design System** and tested across breakpoints:

| Breakpoint | Layout Behavior |
|---|---|
| **Desktop (`1280px` / `1440px`)** | Persistent dark navy sidebar (`#123047`), global search header, multi-column KPI & analytics grids, full data tables, map + right-side detail panel. |
| **Tablet (`768px` – `1023px`)** | Labeled navy sidebar (`224px`), 2-column KPI & card grids, adaptive map + bottom sheet for marker details. |
| **Mobile (`375px` – `767px`) & Small Mobile (`320px`)** | Compact top bar with slide-over navigation drawer, fixed 4-tab bottom navigation (`Home`, `Map`, `Reports`, `Profile`), tables transformed into cards, touch-friendly map controls, zero horizontal overflow. |

**Honest Offline & PWA Support:** Includes `manifest.webmanifest` and `public/sw.js` to cache the app shell, plus timestamped local caching for public reads with a clear stale-data `OfflineBanner`. Offline writes are never faked.

---

## System Architecture

```mermaid
flowchart LR
    U["Resident / Admin Browser\n(Desktop · Tablet · Mobile · PWA)"] --> R["React 18 + Vite + TypeScript\nTailwind CSS v4 · React Router"]
    R --> M["Leaflet + OpenStreetMap\n(Interactive Map & Pickers)"]
    R --> S["Supabase Client\n(Anon / Publishable Key Only)"]
    S --> A["Supabase Auth\n(JWT Session · RBAC)"]
    S --> DB["PostgreSQL (16 3NF Tables)\nRLS · Triggers · Views · RPC"]
    S --> ST["Supabase Storage\n(report-images Private · area-images Public)"]
```

---

## Database & Security Design

Full Crow's Foot ERD, 16-table Data Dictionary, and UNF → 1NF → 2NF → 3NF Normalization Proof are documented in [`docs/DATABASE_DOCUMENTATION.md`](docs/DATABASE_DOCUMENTATION.md).

- **16 Normalized 3NF Tables** in [`supabase/migrations/0001_schema.sql`](supabase/migrations/0001_schema.sql):
  `barangays`, `profiles`, `evacuation_centers`, `supply_items`, `center_inventory`, `inventory_transactions`, `stores`, `store_products`, `disaster_events`, `event_barangays`, `affected_areas`, `community_reports`, `report_status_history`, `announcements`, `center_updates`, `activity_logs`.
- **3 Genuine Many-to-Many (M:N) Junction Tables:**
  - `center_inventory` (`evacuation_centers` ↔ `supply_items`)
  - `store_products` (`stores` ↔ `supply_items`)
  - `event_barangays` (`disaster_events` ↔ `barangays`)
- **Server-Side SQL Automation** in [`supabase/migrations/0002_functions_triggers_views.sql`](supabase/migrations/0002_functions_triggers_views.sql):
  - `handle_new_user()` trigger — auto-creates `profiles` row on registration with hardcoded `role = 'standard_user'`.
  - `protect_profile_fields()` trigger — prevents non-admins from escalating `role` or altering `email`.
  - `apply_inventory_transaction()` trigger — atomically updates `center_inventory` and rejects negative stock.
  - `track_report_status()`, `record_center_update()`, `log_activity()` triggers — automatic audit & history trails.
  - `v_center_supply_status` SQL View & `dashboard_summary()` RPC function — live dashboard KPIs & stock status.
- **Row Level Security (RLS)** in [`supabase/migrations/0003_rls_policies.sql`](supabase/migrations/0003_rls_policies.sql):
  - Enabled on **all 16 tables** and both Storage buckets with explicit `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies.

---

## Project Structure

```text
evacready-mati/
├── public/
│   ├── icons/icon.svg
│   ├── manifest.webmanifest
│   ├── offline.html
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── charts/          # Recharts ResourceAvailabilityChart & HazardBreakdownChart
│   │   ├── common/          # BrandLogo, PageHeader, KpiCard, AlertBanner, OfflineBanner
│   │   ├── layout/          # Responsive AppShell (sidebar, drawer, bottom nav)
│   │   ├── maps/            # DisasterMap, MapWorkspace, LocationPickerMap
│   │   ├── navigation/      # Role-based navigation configs
│   │   └── ui/              # Button, Badge, FormFields, Modal, ConfirmDialog, Feedback
│   ├── contexts/            # AuthContext, ToastContext, OnlineContext
│   ├── hooks/               # useBarangays, useMapData
│   ├── pages/
│   │   ├── admin/           # 10 Admin management & dashboard pages
│   │   ├── auth/            # Login, Register, ForgotPassword, ResetPassword
│   │   ├── public/          # LandingPage, PublicMapPage
│   │   ├── shared/          # ProfilePage
│   │   └── user/            # 8 Standard User pages
│   ├── routes/              # ProtectedRoute (RBAC)
│   ├── services/
│   │   ├── auth/            # Supabase Auth wrapper
│   │   └── supabase/        # Supabase client & typed CRUD/RPC/Storage dataService
│   ├── styles/index.css     # Tailwind v4 Figma design tokens
│   ├── types/models.ts      # TypeScript domain models
│   └── utils/               # Constants, formatters, offlineCache
├── supabase/
│   ├── migrations/
│   │   ├── 0001_schema.sql
│   │   ├── 0002_functions_triggers_views.sql
│   │   └── 0003_rls_policies.sql
│   └── seed.sql             # 26 Mati City barangays + labeled sample records
├── docs/
│   ├── DATABASE_DOCUMENTATION.md
│   └── DEPLOY_AND_DEFENSE_GUIDE.html
├── .env.example
├── vercel.json
└── package.json
```

---

## Local Development Setup

### Prerequisites
- **Node.js 20+** and **npm**
- A free **Supabase** project ([supabase.com](https://supabase.com))

### 1. Clone & Install
```bash
git clone https://github.com/jessamaeelesio8-hub/evacready-mati.git
cd evacready-mati
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your Supabase project URL and **anon / publishable** key (never use the `service_role` key in frontend code):
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

### 3. Run Supabase SQL Migrations
In the **Supabase SQL Editor**, execute these files in exact order:
1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_functions_triggers_views.sql`
3. `supabase/migrations/0003_rls_policies.sql`
4. `supabase/seed.sql` *(optional sample data for development/demo)*

### 4. Provision an Admin Account
Register an account normally at `/register`, then promote it in the **Supabase SQL Editor**:
```sql
update public.profiles
set role = 'admin'
where email = 'admin@gmail.com';
```

### 5. Run Locally
```bash
npm run dev
```

### Available Scripts
| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle |
| `npm run typecheck` | Run TypeScript strict type checking |
| `npm run lint` | Run ESLint across `src/` |
| `npm run preview` | Preview the production build locally |

---

## Deploying to Vercel

1. Sign in to [vercel.com](https://vercel.com) with GitHub and click **Add New → Project**.
2. Import **`jessamaeelesio8-hub/evacready-mati`** (Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add **`VITE_SUPABASE_URL`** and **`VITE_SUPABASE_ANON_KEY`** under **Environment Variables**.
4. Click **Deploy** — [`vercel.json`](vercel.json) is preconfigured with SPA rewrites so direct route refreshes never return 404.
5. In **Supabase Dashboard → Authentication → URL Configuration**, set **Site URL** to your live Vercel URL and add `https://<your-app>.vercel.app/**` to **Redirect URLs**.

---

## License & Academic Context

Developed as an individual Unified Web Development & Database Management Final Project for **Mati City, Davao Oriental, Philippines**.
