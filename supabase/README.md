# Supabase Setup Guide — BOLD Furniture

This app connects directly to your Supabase project using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. When those environment variables are not set, the app runs smoothly in local browser storage mode so nothing breaks while you prepare your project.

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Save your database password somewhere safe.

## 2. Create Tables & Security Policies

1. Open **SQL Editor → New Query** in your Supabase Dashboard.
2. Copy the entire contents of `supabase/schema.sql`, paste it in, and click **Run**.

This creates all 9 tables (`admin_users`, `categories`, `products`, `rooms`, `site_settings`, `inquiries`, `media_assets`, `analytics_counters`, `activity_logs`), enables Row Level Security (RLS), and installs the safe `increment_analytics` RPC function.

## 3. Seed Your Collection & Roles

1. Open another **SQL Editor → New Query**.
2. Copy the entire contents of `supabase/seed.sql`, paste it in, and click **Run**.

This script is idempotent (safe to re-run) and loads:
- **Owner & Editor roles**: `managing.dir@boldfurniture.et` (`owner`) and `barkotteketel943@gmail.com` (`editor`)
- **5 categories**: Office, Public, Home, School, Lab
- **26 products** with full specs and Amharic translations
- **5 homepage rooms** ("Five Rooms of Form")
- **Catalogue 2027** and showroom/site settings

## 4. Create Auth Logins for Owner & Editor

Passwords are never stored inside `public.admin_users`; Supabase Auth handles them securely.

1. Go to **Authentication → Users → Add user → Create new user**.
2. Create an account for `managing.dir@boldfurniture.et` with a strong password (check **Auto Confirm User**).
3. Create an account for `barkotteketel943@gmail.com` with a strong password (check **Auto Confirm User**).

Optional: Under **Authentication → Providers → Email**, disable public sign-ups if you only want team members created manually by an Owner.

## 5. Connect Environment Variables

1. In Supabase, go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon / public key** (never put your `service_role` secret key in the frontend)
2. Add them to your environment (`.env` locally or your host's environment variables):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

3. Restart or redeploy the app and open `/admin`.
