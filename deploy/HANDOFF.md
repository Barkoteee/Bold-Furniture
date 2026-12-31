# BOLD Furniture — Self-Hosting & Telecloud Deployment Handoff

This package contains the full website and `/admin` dashboard source code, connected to Supabase for live data, quote submissions, analytics, and authentication.

## What You Receive
- **Source code** (GitHub repository or ZIP archive, excluding `.env`)
- **Database schema & seed SQL**: `supabase/schema.sql` and `supabase/seed.sql`
- **Server routing configs**:
  - Apache / Plesk: `public/.htaccess` (automatically copied into `dist/.htaccess` when built)
  - Nginx: `deploy/nginx.conf.example`
  - Vercel (optional): `vercel.json`

## Option A — Fast Upload (Built Static Files on Telecloud)
Use this if the database stays on the existing Supabase project.

1. Create a `.env` file in the project root with your two public values:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```
   *(Never use a `service_role` or `sb_secret_` key in `.env`.)*
2. Build the production bundle:
   ```bash
   npm install
   npm run build
   ```
3. Upload everything inside the generated **`dist/`** folder to your Telecloud web root (e.g., `/var/www/bold-furniture/dist` or your Plesk `httpdocs/` folder).
4. Configure SPA routing so `/admin` loads cleanly on direct visits and refresh:
   - **Apache / Plesk:** Make sure the hidden `.htaccess` file inside `dist/` was uploaded.
   - **Nginx:** Adapt `deploy/nginx.conf.example` and reload Nginx (`nginx -t && systemctl reload nginx`).
5. Enable HTTPS (SSL certificate) on `boldfurniture.et` and verify:
   - Homepage loads with all 5 rooms, 26 products, and Catalogue 2027 PDF.
   - `https://boldfurniture.et/admin` opens the sign-in screen (no 404).
   - Signing in shows **Settings & Copy → Team & Roles** as connected to Supabase Auth.

## Option B — Moving Supabase Ownership to the Client
- **Transfer the Supabase org/project** in Supabase Dashboard → **Organization Settings** (invite the Managing Director as Owner), so the client controls billing, backups, and user logins directly.
- **Or recreate on a new Supabase project**: run `supabase/schema.sql`, then `supabase/seed.sql`, create Auth users for Owner (`managing.dir@boldfurniture.et`) and Editor (`barkotteketel943@gmail.com`), and update `.env` before rebuilding.

## Admin Accounts & Security Checklist
- **Owner:** `managing.dir@boldfurniture.et` (full access, team roles, analytics reset, backup/restore)
- **Editor:** `barkotteketel943@gmail.com` (content, products, rooms, catalogues, quotes)
- Share initial passwords securely outside of email/code repos, and have each user update theirs as needed.
- Under **Supabase → Authentication → Providers**, keep **Allow new users to sign up** turned **off** so only invited team accounts can exist.
- Never share or commit the Supabase `service_role` / `sb_secret_` key in frontend code or GitHub.
