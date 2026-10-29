# MOON Café

A responsive, menu-first café website with a separate admin workspace. Customers do not need accounts.

## What's included

- Home, Menu, Offers, Our Story, and Visit pages.
- Mobile navigation, menu search/categories, item details, price/variant formatting, and availability labels.
- First-visit guided tour with progress, skip, back/next, replay, and versioned completion.
- Admin UI at `/moon-control` for menu, offers, global branding, café details, tour, access, and activity.
- Supabase migration with tables, row-level security (RLS), default preview records, roles, publication state, and audit logs.
- Vercel client-side routing and security headers.
- GitHub Actions quality checks on push, pull request, and manual dispatch.

## Deployment and integration status

- The full static site is linked to the existing Vercel `moon-cafe` project and a Git-backed production deployment from private GitHub `main` reached `READY`. Deployment URL: https://moon-cafe-ten.vercel.app
- GitHub repository: https://github.com/mooncafe212-gif/moon-cafe (private). GitHub Actions quality checks pass on push and pull requests.
- Supabase project `moon-cafe` exists in the `eu-central-1` region on the quoted $0/month project-cost path. The initial schema and RLS-hardening migration are applied; all 10 public tables have RLS enabled. Project dashboard: https://supabase.com/dashboard/project/owooymrhddehjgpegwqu
- `config.js` is connected using the public publishable key (safe for browser use). No service-role or secret key is stored in browser code or the repository.
- Admin sign-in is not ready until the owner account is created in Supabase Auth, public sign-ups are disabled, and the owner profile is bootstrapped. Starter menu items and offers remain unpublished so unverified example prices and terms are not presented as real café details.

## Run and validate locally

Serve the root folder over HTTP (ES modules should not be loaded from a `file://` URL):

```bash
npm run check
python -m http.server 4173
```

Open http://localhost:4173.

## Supabase setup

1. Use the existing `moon-cafe` project: https://supabase.com/dashboard/project/owooymrhddehjgpegwqu
2. For a fresh install, run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/20261029211610_harden_rls_helpers.sql`.
3. Disable public sign-ups in Authentication settings, then create/invite the owner account privately through Supabase Auth. The browser app intentionally has no customer registration flow.
4. `config.js` is already configured for the existing project using its public publishable key. For a different project, set the project URL and public key there:

   ```js
   window.MOON_CONFIG = {
     supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
     supabaseAnonKey: "YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY"
   };
   ```

5. Promote the owner from the SQL Editor by replacing the example email:

   ```sql
   insert into public.profiles (id, email, display_name, role)
   select id, email, coalesce(raw_user_meta_data->>'full_name', 'MOON Owner'), 'owner'
   from auth.users
   where lower(email) = lower('OWNER_EMAIL_HERE')
   on conflict (id) do update set role = 'owner', email = excluded.email;
   ```

6. Visit `/moon-control` and sign in. Keep sign-ups disabled; invite staff accounts privately.

**Never put a Supabase `service_role` or secret key in `config.js` or browser code.** Browser config contains only public values; RLS must stay enabled and reviewed.

## Important preview placeholders

Menu item rows and offers are sample records, but remain unpublished in Supabase. Enter the real menu, prices, contact details, hours, offer terms, and approved image URLs through the admin before publishing them. The starter defaults to EGP and `Africa/Cairo`; confirm these in settings. Verify media usage rights before launch.

## Publishing model

- Menu/offer/global-brand changes are intended to be saved and published through MOON Control to Supabase.
- Code, layout, styling, and schema changes go through GitHub and a Vercel deployment.
- No customer login, public registration, checkout, or payment processing is included in this first version.
