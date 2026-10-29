# MOON Café

Responsive, menu-first café website for MOON with an authenticated admin workspace at `/moon-control`.

## Features

- Public home, menu, offers, story, and visit sections.
- Menu search, category filters, product detail feedback, responsive navigation.
- First-visit tour with skip, progress, replay, and local completion state.
- Private admin workspace UI with role checks, menu/offer editing, brand settings, page content, media, tour, and access/activity screens.
- Supabase PostgreSQL schema with row-level security, seed preview data, administrator profiles, publication state, and audit records.
- Vercel security headers/routing and GitHub Actions quality checks.

## Important current state

- The Supabase public URL and anon key in `config.js` are blank on purpose.
- Admin authentication and persistent edits are not activated until a Supabase project is connected and its migration is applied.
- All listed item prices, offers, café contact details, opening hours, and some copy are sample placeholders; verify them before launch.
- Never put a Supabase service-role or secret key in browser code. Keep public sign-up disabled and create admin accounts privately.
- This is a static HTML/CSS/ES module project; no framework build is required for Vercel.

## Run locally

From the repository root:

```bash
npm run check
python -m http.server 4173
```

Then open http://localhost:4173.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_initial_schema.sql` in its SQL editor.
3. Disable public sign-ups and create/invite the owner through Supabase Auth.
4. Add the Supabase URL and public anon/publishable key to `config.js`.
5. Promote the intended owner account through the SQL editor using the procedure in the migration/implementation notes.
6. Sign in at `/moon-control`.

## Deploy

Connect this repository to the existing Vercel project `moon-cafe`, with the repository root as the project root and no build command. Commits to the connected branch should trigger deployments. Use preview deployments to verify changes before releasing to production.

## Launch checklist

- [ ] Connect Supabase and apply the SQL migration
- [ ] Create owner/admin accounts privately and verify role permissions
- [ ] Confirm menu names, prices, sizes, allergens and availability
- [ ] Confirm offers, date ranges and terms
- [ ] Confirm café address, timezone, hours, phone and socials
- [ ] Replace preview photography and verify media usage rights
- [ ] Test menu, mobile navigation, tour replay/skip, admin drafts and publishing
- [ ] Verify RLS, CSP, cache refresh, backups and recovery before launch
