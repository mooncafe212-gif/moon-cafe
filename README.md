# MOON Café — Website & Admin Starter

MOON is a responsive, menu-first café website with customer-facing pages and a separate `/moon-control` administration area. The public experience needs no customer account. The admin sign-in uses Supabase Auth, and database access is constrained with Row Level Security (RLS).

## What is included

- Home, Menu, Offers, Our Story, and Visit pages.
- Responsive mobile navigation and a calm editorial visual system.
- Menu search, category filters, product details, sizes/variants, price formatting, featured items, and availability labels.
- Offers with publication state and start/end times.
- First-visit tour with progress, skip, back/next, versioned local completion, and an admin editor.
- Private admin workspace: overview, menu/category management, offer management, global branding and café settings, tour management, access/activity view.
- Global brand settings for café name, logo, colors, hero copy/image, contact data, currency, announcement bar, and tour version.
- Supabase SQL migration with tables, RLS policies, default sample records, grants, and audit logs.
- Vercel routing/security headers and a sample-content notice when Supabase is not configured.
- GitHub Actions quality workflow and a local project integrity/security check.

## Important current state

- `config.js` is intentionally blank. The public site uses illustrative preview data until the café's real Supabase project is configured.
- The admin dashboard will not fake a login. It stays at a setup notice until Supabase is configured.
- Sample prices, sample offers, text, and image URLs are placeholders. Confirm all prices, contact details, opening hours, logo, licensing/usage rights for media, and promotion terms before a public launch.
- The `moon-cafe` Vercel project exists and a minimal one-file design prototype has reached `READY`. The fuller multi-file starter in this repository bundle has not yet been deployed from GitHub; do not treat the prototype deployment as production-ready.
- The connected GitHub account currently exposes no repositories and the available GitHub actions cannot create a new repository. Create a private `moon-cafe` repository, then upload this bundle and connect it to Vercel to enable repeatable Git-based deployments.
- This starter bundle includes source code, not connected production credentials. No secrets are packaged.

## 1. Create the database in Supabase

1. Create a Supabase project.
2. Open its SQL Editor and run `supabase/migrations/001_initial_schema.sql`.
3. In Authentication settings, disable public sign-ups. Create/invite the owner account privately.
4. Add the project URL and the public anon/publishable key to `config.js`:

   ```js
   window.MOON_CONFIG = {
     supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
     supabaseAnonKey: "YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY"
   };
   ```

   These browser values are public by design. **Never put a `service_role` or secret key in this file or in any browser code.**

5. Promote the owner account through the Supabase SQL Editor, replacing the example email:

   ```sql
   insert into public.profiles (id, email, display_name, role)
   select id, email, coalesce(raw_user_meta_data->>'full_name', 'MOON Owner'), 'owner'
   from auth.users
   where lower(email) = lower('OWNER_EMAIL_HERE')
   on conflict (id) do update set role = 'owner', email = excluded.email;
   ```

6. Sign in at `/moon-control`. To add staff, create/invite the user privately through Supabase Auth first. The owner can then assign `admin` or `editor` access in MOON Control. Keep public registration disabled.

## 2. Run locally

Because the application uses browser ES modules, serve it over HTTP rather than opening `index.html` directly. For example:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`. The site runs in clearly labeled sample-preview mode until `config.js` is configured.

## 3. Push to GitHub and connect Vercel

1. Create a **private** GitHub repository named `moon-cafe` (or your preferred name).
2. Upload the contents of this bundle to the repository root. Do not upload secret keys.
3. In Vercel, open the existing `moon-cafe` project and connect it to the repository. Use the repository root as the root directory. This is a static HTML/CSS/JavaScript app, so it does not need a build command. The repo includes a GitHub Actions quality check (`npm run check`) that should pass before merging.
4. Set the preview access policy intentionally. A preview can be public for design review or protected for a private review. The admin route's real protection is Supabase Auth and RLS, not an obscure URL.
5. Commit future code changes to GitHub. Use Vercel preview deployments to verify those code changes before release.
6. For production, attach the café's domain after confirming the real menu/contact information and Supabase configuration.

Vercel project names and settings can be reviewed in the Vercel dashboard. Changes to content made in MOON Control are stored in Supabase and do not require a new Vercel deployment. Code changes do require a Git commit/deployment.

## 4. How publishing works

- The public site reads live records from `site_settings_public`, `menu_categories`, `menu_items`, `menu_variants`, `offers`, and published `tour_steps`.
- Menu and offer changes are saved through authenticated Supabase requests; row policies check the signed-in user's profile role.
- Global settings support **Save draft** and **Save & publish**. Draft values live in `site_settings_drafts`, and public pages read `site_settings_public` only.
- Static site changes (layouts, styles, JavaScript behavior, schema migrations) go through GitHub/Vercel; ordinary menu and brand changes go through MOON Control.

## 5. Security and release checklist

- Keep RLS enabled on all public tables; review policies as features change.
- Do not rely on route secrecy or `noindex` as access control.
- Do not add a public sign-up flow.
- Keep owner-only role management in place; grant least-privilege access.
- Protect Supabase and Vercel secrets, and never commit `.env` files containing secrets.
- Replace all sample content and review image usage rights before launch.
- Verify prices, offer dates/terms, time zone (`Africa/Cairo` by default), address, phone, social links, and opening hours.
- Test signed-out access, wrong-role logins, RLS, drafts, publishing, mobile behavior, keyboard navigation, and tour skip/replay.
- Configure database backups and test a recovery path before relying on the website for daily operations.

## Project decisions for this starter

- No customer sign-up or customer login.
- No checkout or payment processing in the first version.
- English copy by default; the schema is ready for future localization work.
- EGP/Africa-Cairo preview defaults; both should be verified in the admin before launch.
