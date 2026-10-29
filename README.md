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

- The full static site (HTML, JavaScript, CSS, public config placeholder, and Vercel configuration) has been submitted to the existing Vercel `moon-cafe` project. The Vercel API reported the deployment `READY` on 2026-10-29. Deployment URL: https://moon-cafe-moon-5a29.vercel.app
- GitHub repository: https://github.com/mooncafe212-gif/moon-cafe (private).
- Vercel's connected GitHub namespace currently cannot see this private repository, so automatic deploy-on-push is not connected yet. In the Vercel team dashboard, connect/install the GitHub integration for the account that owns `mooncafe212-gif/moon-cafe`, then connect this repository to the existing `moon-cafe` project. Keep the project root at the repository root and the build command empty.
- The Supabase URL and public anon/publishable key in `config.js` remain intentionally blank. Until Supabase is configured, the site stays in clearly identified preview mode and admin login/persistent editing are unavailable.

## Run and validate locally

Serve the root folder over HTTP (ES modules should not be loaded from a `file://` URL):

```bash
npm run check
python -m http.server 4173
```

Open http://localhost:4173.

## Supabase setup

1. Create a Supabase project.
2. In its SQL Editor, run `supabase/migrations/001_initial_schema.sql`.
3. Disable public sign-ups. Create/invite the owner account privately through Supabase Auth.
4. Put the project URL and public anon/publishable key in `config.js`:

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

Menu prices, café contact data, hours, offers, promotion terms, copy, and image URLs are examples. Verify everything before making the site an official café channel, and confirm that any media has appropriate usage rights. The starter defaults to EGP and `Africa/Cairo`; confirm these in settings.

## Publishing model

- Menu/offer/global-brand changes are intended to be saved and published through MOON Control to Supabase.
- Code, layout, styling, and schema changes go through GitHub and a Vercel deployment.
- No customer login, public registration, checkout, or payment processing is included in this first version.
