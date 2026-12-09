# EvacReady Mati

**A Web-Based Disaster Response, Evacuation Center, Affected Area, and Essential Supplies Mapping System for Mati City, Davao Oriental**

Academic Final Project — Web Development & Database Management

---

## Overview

EvacReady Mati is a disaster preparedness and community information platform for residents of Mati City, Davao Oriental, Philippines. It provides an interactive map showing evacuation centers, hazard-affected areas, food stores, and water stations.

**Two user roles:** Admin and Standard User.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| Forms | React Hook Form + Zod |
| Map | Leaflet + React Leaflet + OpenStreetMap |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL + Auth + Storage) |
| Deployment | Vercel |

---

## Setup Instructions

### 1. Clone and install

```bash
git clone <your-repo-url>
cd evacready-mati
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Never commit `.env` to Git.**

### 3. Set up the Supabase database

In your Supabase project SQL Editor, run these files **in order**:

1. `supabase/schema.sql` — Creates all 15 tables with constraints
2. `supabase/functions.sql` — Creates triggers and functions
3. `supabase/policies.sql` — Enables RLS and creates all policies
4. `supabase/views.sql` — Creates dashboard views
5. `supabase/seed.sql` — Inserts barangay list and demo data

### 4. Create the first Admin account

Standard registration always creates a `user` role. To create an Admin:

1. Register normally through the app to create an account.
2. Go to **Supabase Dashboard → Table Editor → profiles**.
3. Find your user row and change `role` from `user` to `admin`.

> **Security note:** Never expose the Supabase service-role key in frontend code. Role changes must be done through the Supabase dashboard or a trusted server-side process.

### 5. Configure Supabase Auth URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL:** `http://localhost:5173` (development) or your Vercel URL (production)
- **Redirect URLs:** Add both `http://localhost:5173/**` and `https://your-app.vercel.app/**`

### 6. Run development server

```bash
npm run dev
```

---

## Deployment to Vercel

1. Push to GitHub.
2. Import the repository in Vercel.
3. Add environment variables in **Vercel → Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. The `vercel.json` handles SPA routing automatically.
5. Update Supabase Auth redirect URLs to include your Vercel production URL.

---

## Project Structure

```
src/
  components/
    common/       # Badge, Button, FormFields, Loader, Modal, States
    layout/       # AdminLayout, UserLayout
    map/          # DisasterMap (Leaflet)
  hooks/          # useAuth, useData
  pages/
    admin/        # Dashboard, Centers, Stores, Events, Areas, Inventory, Reports, Announcements, Barangays, Users, Logs
    auth/         # Login, Register, ForgotPassword
    public/       # LandingPage, MapPage
    user/         # Dashboard, Map, MyReports, Announcements, Profile
  routes/         # ProtectedRoute, PublicOnlyRoute
  services/       # supabase.ts, authService.ts, dataService.ts
  types/          # TypeScript interfaces
  utils/          # constants, color maps, formatters
  validation/     # Zod schemas

supabase/
  schema.sql      # All 15 tables
  functions.sql   # Triggers and functions
  policies.sql    # RLS policies
  views.sql       # Dashboard views
  seed.sql        # Barangay list + demo data
```

---

## Database Tables

1. `profiles` — User accounts linked to auth.users
2. `barangays` — Mati City barangay directory
3. `evacuation_centers` — Center locations and capacity
4. `supply_items` — Relief supply catalog
5. `center_inventory` — M:N junction: centers ↔ supplies
6. `inventory_transactions` — Stock in/out records
7. `stores` — Food stores and water stations
8. `store_products` — M:N junction: stores ↔ supplies
9. `disaster_events` — Typhoon/flood/landslide events
10. `affected_areas` — Hazard locations per event
11. `community_reports` — Resident-submitted reports
12. `report_status_history` — Report audit trail
13. `announcements` — Emergency notices
14. `center_updates` — Center change log
15. `activity_logs` — Admin activity audit

---

## Security

- Row Level Security enabled on all tables
- Standard Users cannot access admin routes (enforced by RLS + frontend guards)
- Users cannot change their own role
- No service-role key in frontend code
- All secrets in environment variables only

---

## Important Disclaimer

EvacReady Mati is a community information platform. In case of immediate danger, always follow official emergency instructions and contact verified emergency services. Information shown may not reflect real-time conditions.

---

## AI Disclosure

This project was developed with AI assistance (Amazon Q Developer) for code scaffolding, boilerplate generation, SQL schema design, and debugging. All architecture decisions, data accuracy, and academic documentation remain the responsibility of the student.

---

*Mati City, Davao Oriental, Philippines — Academic Project*
