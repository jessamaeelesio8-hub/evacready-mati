# EvacReady Mati

**Be Prepared. Stay Safe. Stay Informed.**

EvacReady Mati is a responsive disaster preparedness, evacuation center monitoring, affected-area reporting, and essential-resource locator platform designed specifically for **Mati City, Davao Oriental, Philippines**.

> **Disclaimer:** EvacReady Mati is an information platform and does not replace official emergency services or announcements from authorized government agencies. Seed records in `supabase/seed.sql` are clearly labeled sample data (`is_sample = true`) for development and demonstration.

---

## Features & Roles

The application implements **exactly two roles**:

1. **Admin (`admin`)**
   - Live database-driven Response Dashboard (KPIs, interactive map, resource availability chart, hazard breakdown chart, recent reports & activity)
   - Full Interactive Disaster Map with layer toggles, search, barangay filter, and map/list view
   - CRUD management for Evacuation Centers (with occupancy ≤ capacity validation), Food & Water Locations (with product availability), Affected Areas (with severity & verification), Disaster Events, Relief Resources (supply catalog, center inventory, trigger-backed stock transactions), Community Reports verification workflow, Emergency Announcements, and automatic Activity Logs
2. **Standard User (`standard_user`)**
   - Community Preparedness Home with urgent alerts, map preview, and quick actions
   - Interactive Disaster Map with responsive desktop side panel and mobile bottom sheet
   - Evacuation Center discovery, Food & Water locator, Affected Areas browser
   - Community Incident Reporting with interactive map coordinate picker and private image upload (JPG/PNG/WebP ≤ 5 MB)
   - My Reports tracker (own reports only, enforced by RLS) with status history
   - Published Emergency Announcements feed & Profile management

Public registration always creates `standard_user` accounts. Admin accounts must be provisioned securely in Supabase.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, TypeScript, Tailwind CSS v4, React Router v6, Lucide React, React Hook Form + Zod, Recharts, Leaflet + React Leaflet (OpenStreetMap)
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage, Row Level Security, SQL Triggers, Views, RPC Functions)
- **PWA & Hosting:** Web App Manifest, Service Worker with honest offline/stale-data indicators, Vercel SPA configuration

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase environment variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase project URL and **anon** public key (never put the `service_role` key in frontend env vars):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

3. **Run database migrations and seed data**
   In the Supabase SQL Editor (or via Supabase CLI), run in order:
   1. `supabase/migrations/0001_schema.sql`
   2. `supabase/migrations/0002_functions_triggers_views.sql`
   3. `supabase/migrations/0003_rls_policies.sql`
   4. `supabase/seed.sql` (optional sample data for development/demo)

4. **Provision an Admin account**
   Register an account normally via `/register` (or create one in Supabase Auth), then promote it in the Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@example.com';
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

---

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the repository into Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
4. `vercel.json` is preconfigured with SPA rewrites so all React Router paths resolve properly.

---

## Documentation

- [Database ERD, Data Dictionary, Normalization (UNF → 3NF), RLS & SQL Objects](docs/DATABASE_DOCUMENTATION.md)
