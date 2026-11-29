# Vishant Ubale: Portfolio

Status: foundation only. See "Implemented" and "Not yet built" below.

## Setup
1. `npm install` then `cp .env.example .env` and fill in your Supabase URL and anon key.
2. Run `supabase/migrations/0001_init.sql` in the Supabase SQL editor.
3. Create your admin user (Authentication > Users), then run:
   `insert into public.admin_users (user_id) values ('<your-user-uuid>');`
4. `npm run dev`. Build with `npm run build`. Deploy on Vercel (add the two VITE_ env vars; add an SPA rewrite to /index.html).

## Implemented
- Schema for all 12 suggested tables plus `admin_users`, constraints, indexes, RLS, storage bucket policies
- Social links: safe-URL validation, admin CRUD with reorder/enable/resume flag, shared footer/contact/home component
- Contact form with client and DB-level validation, honeypot, anon insert-only policy
- Layout, routing shell, theme toggle, home hero, 404

## Not yet built
About, Projects (+details), Skills, Education, Achievements, Certificates (+orbit), Resume (+PDF), Blog, admin auth gate and other admin sections, PWA, SEO metadata, email notifications.

## Session 2 additions
- Auth: `AuthContext` + `RequireAdmin` (checks the server-side `is_admin()` RPC). All `/admin/*` routes except `/admin/login` are gated. Real enforcement is RLS: without a row in `admin_users`, every write and every contact_messages read fails at the database.
- Generic admin CRUD (`src/admin/resources`): projects, project gallery, skills, education, achievements, certificates (image/PDF upload), blog, gallery. Messages and social links have dedicated screens.
- Public: Projects list (search + category filter) and `/projects/:slug` detail with gallery, links and related projects.

## Verify routing locally
`grep -n 'path="about"' src/App.tsx` must print a line. If it does not, your local copy is older than this version; replace `src/` with the one from the latest zip.

## Password recovery
Supabase dashboard > Authentication > URL Configuration: set Site URL to `http://localhost:5173` and add `http://localhost:5173/admin/reset-password` (and your production equivalent) to Redirect URLs. Without the allow-list entry Supabase ignores the redirect and sends the link to the Site URL, which opens the normal site.
Flow: /admin/login > Forgot password? > email > /admin/reset-password > /admin/login.
