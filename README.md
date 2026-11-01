# MOON Café

A responsive, menu-first café website with a separate admin workspace. Customers do not need accounts.

## What's included

- Home, Menu, Offers, Our Story, and Visit pages.
- Mobile navigation, bilingual menu search/categories, item details, price/variant formatting, and availability labels.
- Responsive digital menu book: cover, table of contents, category chapters, desktop two-page spreads, mobile single-page swipes/taps, page-turn animation, keyboard navigation, and multi-page print layout.
- MOON Control bulk menu importer: CSV template/download, validation and preview, category creation, size variants, Arabic fields, and matching multiple product-image uploads. New items remain drafts unless explicitly approved.
- First-visit guided tour with progress, skip, back/next, replay, and versioned completion.
- Admin UI at `/moon-control` for editable menu items/prices/sizes, categories, offers, promo codes, global branding, public-page copy, images, café details, first-visit tour, staff access, and activity.
- Premium interaction layer: persistent light/dark mode with a coffee-spill transition, pointer halo/trail on fine pointers, subtle magnetic and tilt interactions, scroll reveals, reading progress, back-to-top, keyboard command palette (`Ctrl/Cmd + K` or `/`), and admin quick-create shortcuts.
- Direct image uploads to the `moon-media` Supabase Storage bucket (JPG/PNG/WebP/GIF/AVIF; 8 MB maximum), with public read access and staff-only upload/update/delete policies.
- Dedicated `promo_codes` table with RLS, date windows, percentage/fixed/free-item display types, optional offer links, minimum spend, planned usage limits, and public copy-code display.
- Supabase tables with row-level security (RLS), staff roles, publication state, audit logs, public-safe live update signals, moderated guest reviews, anonymous analytics events, and staff-entered sales counts.
- Vercel client-side routing and security headers.
- GitHub Actions quality checks on push, pull request, and manual dispatch.

## Deployment and integration status

- The full static site is linked to the existing Vercel `moon-cafe` project. The current production deployment from GitHub `main` is `READY` at https://moon-cafe-ten.vercel.app; production aliases are managed by Vercel.
- GitHub repository: https://github.com/mooncafe212-gif/moon-cafe (private). GitHub Actions quality checks pass on push and pull requests.
- Supabase project `moon-cafe` exists in the `eu-central-1` region on the Free plan. The schema and security-hardening migrations are applied; the current backend audit confirmed RLS on all 13 exposed public tables. Project dashboard: https://supabase.com/dashboard/project/owooymrhddehjgpegwqu
- `config.js` is connected using the public publishable key (safe for browser use). No service-role or secret key is stored in browser code or the repository.
- Supabase currently has one confirmed Auth user and one active `owner` profile. Verify an actual browser sign-in before treating the private admin workflow as fully end-to-end tested; keep public registration disabled.
- The live source menu contains 114 published products across 12 published categories. All 114 have prices, Arabic names, and individual product photos. The 5 legacy/demo products remain drafts.
- No offer is currently active and published. The two stored offer records are paused and unpublished until MOON confirms their details.

## Run and validate locally

Serve the root folder over HTTP (ES modules should not be loaded from a `file://` URL):

```bash
npm run check
python -m http.server 4173
```

Open http://localhost:4173.

## Supabase setup

1. Use the existing `moon-cafe` project: https://supabase.com/dashboard/project/owooymrhddehjgpegwqu
2. For a fresh install, run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/20261029211610_harden_rls_helpers.sql`, then `supabase/migrations/20261029212308_admin_management_media_promo_codes.sql`.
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

The original MOON menu is live: 114 source products across 12 categories are published, with 114 distinct slug-matched Pexels photos documented in `PHOTO_CREDITS.md`. Five legacy/demo products remain unpublished. The two stored offers remain paused and unpublished; add and verify real offers in MOON Control before promoting them. Café address and opening hours are still unconfigured, and phone, WhatsApp, Instagram, and contact email are empty. Complete those real business details in **MOON Control → Pages & content** before launch promotion. The site branding and logo variants are configured, and the currency/locale are EGP / `en-EG`. Image uploads go to the public `moon-media` bucket; upload access is restricted to authenticated MOON staff. Verify media usage rights before launch.

## Redesign plan

See [`REDESIGN_PLAN.md`](./REDESIGN_PLAN.md) for the visual direction, shipped interaction work, acceptance criteria, release gates, and future roadmap.

## Publishing model

- Menu items, price variants, category names/descriptions/images, offers, promo codes, shared brand settings, page copy, contact details, tour text, and configurable page imagery can be managed through MOON Control and stored in Supabase.
- Promo codes are currently informational for café/direct orders. The website has no checkout, code validation, redemption counter, or automatic application of discounts; planned usage limits are not enforced.
- Code, layout, styling, and schema changes go through GitHub and a Vercel deployment.
- No customer login, public registration, checkout, or payment processing is included in this first version.


## MOON 2.0: Themes and printed menu

- Open **THEMES** beside the day/night control to choose Moonlight, Espresso, Matcha, Rosewood or Blue Hour.
- Palette and day/night selections are saved per visitor/browser; they do not publish a global brand palette.
- The customer menu is a generated digital book with a cover, contents, category chapters, page numbers, 3D page-turns on desktop, swipe/page controls on mobile, searchable entries and a full-page print layout. Its content comes from the editable Supabase categories and menu items.
- A flat 2D coffee-cup loading state with gentle steam and a short rotating drink label. The browser tab title is simply “MOON Café”.
- A first-visit guided spotlight tour, editable in MOON Control with a CSS selector for each highlighted section and a public replay action.
- A public guest Reviews page where visitors can leave a 1–5 star rating and optional feedback; new reviews remain pending until a MOON owner/manager approves them.
- An Insights & Reviews dashboard for owners/managers with page views, menu views, product-detail interest, daily visitor trends, review moderation, rating summaries, and best sellers based on staff-entered/imported sales counts.
- Privacy-light analytics store random anonymous browser IDs and page/item event metadata only; search text, IP addresses, and visitor profile details are not recorded.
- See [the expanded MOON 2.0 blueprint](./REDESIGN_PLAN.md) for shipped items, roadmap, visual rules and release gates.


## Usability rebuild update

- The repeating announcement strip is retired and its brand-settings input removed.
- The menu page now opens directly into the page-flip digital book; its separate hero is removed, while search, category filtering and product detail interactions remain.
- The custom cursor has a READ state for ordinary text as well as contextual interaction states.
- Admin sign-in styling is being refined without changing the Supabase authentication requirement. There are no default owner credentials; create the owner account privately in Supabase Auth and assign the MOON role.


## MOON V2 — research-backed full redesign

The expanded V2 blueprint is available in [MOON_V2_PLAN.md](./MOON_V2_PLAN.md). It documents professional café and interactive-typography references, the Kinetic Type Field cursor/wave concept, full page layouts, themes, transitions, admin UX, performance/accessibility targets, phased delivery, and release criteria.


## English / Arabic experience and drink transitions

- The header includes an العربية / EN switch; the selected language is stored per browser.
- Arabic mode sets the document language and RTL direction, with responsive rules for navigation, paper menu, product rows, offers, footer, theme studio, admin workspace and sign-in.
- MOON Control now accepts optional Arabic page copy, product/category names and descriptions, offer title/description/terms, and promo-code copy. When an Arabic field is blank, known default interface/sample copy uses the built-in Arabic dictionary; custom café content should be filled in Arabic before launch.
- Arabic product/offer/category columns are included in supabase/migrations/20261030020000_add_arabic_content_fields.sql; the migration has been applied to the connected Supabase project.
- Theme and palette transitions use a short full-screen coffee/liquid wash with a bounded scatter of droplets; language switching uses a shorter version of the same visual language.
- Motion effects use a fixed number of transient elements, prevent overlapping transitions, avoid an external animation dependency, and respect reduced-motion preferences.


- First-visit tour steps also have optional Arabic title/body fields, saved with a separate migration at supabase/migrations/20261030030000_add_arabic_tour_step_content.sql.


## MOON Control operations and live team tools

- MOON Control now uses three ranks: Owner, Manager, Worker. The owner controls ranks; managers edit café content and can invite/remove workers; workers can only update the availability of already-published menu items.
- Invite a person from Team & permissions by email. The server sends a Supabase Auth invitation and creates the corresponding team profile. A manager can invite workers only; only the owner can invite managers or change ranks.
- The staff-management endpoint is a Supabase Edge Function with JWT verification enabled. Its privileged key stays server-side; no service-role/secret key is included in the website bundle.
- A team table shows each member's rank and last sign-in touch. Removing a member deletes their Auth identity and profile; access-version events tell open staff sessions to re-check their membership.
- Public page/menu changes refresh through a public-safe version signal. It carries only a version and timestamp—not menu/profile data—so even unpublishing or deleting a row refreshes open visitor tabs.
- Staff-only drafts, team, and audit updates use a separate authenticated realtime subscription. Unsaved or in-flight forms are protected from realtime rerenders.
- The first-paint and admin loading states use a tappable, steaming coffee cup. Headings and copy have a subtle pointer-positioned underline/glow interaction; these enhancements avoid rewriting text nodes and respect reduced-motion settings.
- Staff invite delivery depends on Supabase Auth email/SMTP and the project's redirect URL allowlist. Set the Edge Function secret MOON_INVITE_REDIRECT_URL to https://moon-cafe-ten.vercel.app/moon-control and allow that URL in Supabase Auth URL Configuration to send invite links straight to the staff workspace.


## Stability and staff operations update

- The initial and admin loading states use an interactive steaming coffee cup. Visitors can stir the cup; the ripple and steam response respects reduced-motion preferences and follows the saved language.
- Owner, manager and worker ranks are enforced by the trusted manage-staff function. Owners can invite workers/managers and change non-owner ranks; managers can invite and pause/restore workers; workers can update availability for published items.
- Team invitations are sent by email through Supabase Auth. Pausing access is reversible and signs out the affected user on the next staff access-version event; it does not delete their Auth account.
- Menu item and variant writes use one transaction through the SECURITY INVOKER function public.moon_save_menu_item. Authenticated managers/owners can execute it; anon cannot.
- Staff access change broadcasts now include is_active changes but ignore ordinary last-seen pings. Admin background refreshes preserve scroll/focus; form saving state only applies to app-owned submission handlers.
- Cursor and sentence hover calculations are coalesced to animation frames to reduce repeated layout work. No extra runtime library or paid service is introduced.


## Digital menu book and bulk menu entry

The public `/menu` route generates its pages from the saved Supabase menu data; it is not a static image or a separate hard-coded menu. Category names/order/descriptions, item names/descriptions, photos, prices, size variants, availability and Arabic fields are maintained through MOON Control. The book reflows as those records change.

For a large existing menu, open **MOON Control → Menu management → Bulk import menu items**. Download the CSV template, fill it in a spreadsheet, export to CSV, and upload it. Product image files can be selected together; put each exact filename in the CSV `image` column. Variants use `Small:95|Medium:115`. The importer validates and previews rows, creates missing categories, and can upload the matching images to the staff-only upload workflow. It keeps imported products unpublished by default; review them before publishing. CSV import supports English and Arabic fields.

The menu title/introduction are editable under **Pages & content**. Category titles and descriptions and each item's Arabic name/description are editable in the corresponding category/item forms. Arabic uses dedicated Noto Arabic UI/display typefaces and right-to-left page layout. Review Arabic product terminology before publication.

## Authentication security note

The connected Supabase organization is currently on the Free plan. Supabase's leaked-password checking (Have I Been Pwned password list check) requires Pro or above, so the corresponding Auth setting is not available on this Free project. Do not paste project secrets into the browser. Use strong owner/staff passwords, and consider enabling the leaked-password check if the project is upgraded to a paid plan. Public customer browsing remains anonymous.


## MOON reviews and Insights

The public **/reviews** page accepts 1–5 star ratings and an optional guest name/comment. Submissions go into `customer_reviews` with status `pending`; only approved submissions are visible to anonymous website visitors. An Owner or Manager reviews the queue in **MOON Control → Insights & reviews** and may approve or hide each review.

The same admin section provides a 30-day snapshot of page views, menu route views, product-detail opens, approved-review rating, pending reviews and a 7-day visit chart. Event rows use a random anonymous browser ID and store page path, event type, optional product ID and timestamp. They do not collect IP addresses, search text, or named visitor profiles.

**Best sellers are not guessed from clicks.** Each menu item now has a recorded sales count field, and CSV import accepts `sales_count`. Add a tally from the café's POS or staff records; product-detail opens are shown separately as product interest, not purchases. The current site has no online ordering or POS integration, so sales counts are manual/imported totals.

The first-visit tutorial now highlights actual page sections. Each step's CSS selector is editable under **MOON Control → First-visit tour**; visitors can replay the introduction from the footer. The admin workspace intentionally omits the public cursor, text-hover, magnetic, tilt, and theme-studio decorations.


## Smart logo studio

Open **MOON Control → Brand & appearance** and upload the logo once in the LOGO IMAGE field. The browser prepares a transparent PNG (when a plain edge-connected background can be identified), generates a light-colour logo for the dark theme, creates a matching favicon, and suggests an accent colour from the logo artwork. It also prepares calm ivory and charcoal base colours.

Both theme variants are previewed before publication. MOON uses `logoUrl` for light mode and `logoDarkUrl` for dark mode, so the full logo keeps its proportions with `object-fit: contain`; it is not forced into a circular crop. The favicon URL is prepared automatically but remains editable. The changes are saved with the normal brand settings draft and only reach the public site when the owner/manager selects **SAVE & PUBLISH**.

Background cleanup is performed locally in the browser and only targets a reasonably uniform colour connected to the image edges. It preserves transparency and leaves complex/mixed backgrounds untouched. For product photos, textured backgrounds, or logos with a detailed photographic background, use a dedicated manual/AI cleanup before uploading. Source logo processing is capped at 8 MB, like the existing media uploader.


## MOON source menu batch — published

The original 12-page MOON menu was imported into the connected Supabase project as 114 source products across 12 categories. The live database now confirms all 114 source products are published, each with a base price, category, Arabic name, and photo. The five legacy/demo products remain drafts. The product-photo map in `app.js` and the `PHOTO_CREDITS.md` provenance file each contain one unique image ID for every published product slug (114 of 114, with no repeated photo IDs).

Size variants are present for Water and all four ice creams. The import and bulk-image tools remain available for future corrections or additions; review prices, variants, translations, and images in MOON Control before changing published content.


## One-file menu and branding upload

The original MOON menu package ZIP can be uploaded directly from **MOON Control → Menu management → Bulk import menu items → One-click menu package import**. Choose `moon-cafe-menu-import-package-v2.zip` and select **UPLOAD 114 PHOTOS + LOGO**. The browser sends the ZIP to the JWT-protected `import-menu-package` Edge Function; that function verifies an active Owner/Manager session, reads the included CSV, matches each photo to its existing product slug, uploads images to the public `moon-media` bucket, and updates only those existing product `image_url` fields. It also uploads the transparent primary logo, dark-theme logo and favicon, then saves their URLs to `site_settings_drafts` without changing public settings. Upload is retryable/idempotent, limited to a 12 MB ZIP and 20 MB total extracted product images. No product, category, offer, or branding content is published during upload.

The 114 source records retain the `source_batch='moon-menu-pdf-2026-10'` marker and have already been published, together with their twelve source categories. The guarded **PUBLISH 114 PRODUCTS** action is therefore a completed first-release step, not a remaining launch task. The five unrelated legacy/demo products and all offer records remain unpublished.
