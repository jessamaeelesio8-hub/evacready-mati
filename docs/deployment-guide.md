# Deployment Guide — EvacReady Mati

## Prerequisites
- Node.js 18+
- Supabase account (free tier)
- GitHub account
- Vercel account (free tier)

---

## Step 1 — Supabase Project Setup

1. Go to https://supabase.com and create a new project
2. Choose a region close to the Philippines (e.g., Southeast Asia)
3. Note your **Project URL** and **anon public key** from Project Settings → API

---

## Step 2 — Run Database SQL

In Supabase Dashboard → SQL Editor, run in this exact order:

```
1. supabase/schema.sql
2. supabase/functions.sql
3. supabase/policies.sql
4. supabase/views.sql
5. supabase/seed.sql
```

Verify tables exist in Table Editor before proceeding.

---

## Step 3 — Configure Auth

In Supabase Dashboard → Authentication → URL Configuration:

**Site URL:**
```
https://your-app.vercel.app
```

**Redirect URLs (add all):**
```
http://localhost:5173/**
https://your-app.vercel.app/**
```

---

## Step 4 — Create First Admin

1. Register an account through the app at `/register`
2. In Supabase Dashboard → Table Editor → profiles
3. Find your row, click Edit, change `role` from `user` to `admin`
4. Save

---

## Step 5 — Local Development

```bash
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

---

## Step 6 — Deploy to Vercel

1. Push code to GitHub (ensure `.env` is in `.gitignore`)
2. Go to https://vercel.com → New Project → Import from GitHub
3. Framework: Vite (auto-detected)
4. Add Environment Variables:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Deploy

The `vercel.json` rewrite rule handles SPA routing so page refreshes work correctly.

---

## Step 7 — Post-Deployment Verification

- [ ] App loads at Vercel URL without console errors
- [ ] Registration creates a new user profile
- [ ] Login redirects admin to `/admin`, user to `/dashboard`
- [ ] Map loads with OpenStreetMap tiles
- [ ] Admin can create evacuation centers
- [ ] Standard user cannot access `/admin` routes
- [ ] Password reset email is received

---

## Environment Variables Reference

| Variable | Description | Where to find |
|---|---|---|
| VITE_SUPABASE_URL | Supabase project URL | Supabase → Settings → API |
| VITE_SUPABASE_ANON_KEY | Supabase anon/public key | Supabase → Settings → API |

**Never use the service_role key in frontend code.**
