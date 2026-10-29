# MOON Café — Redesign & Interaction Roadmap

## Product direction

**Creative direction:** “Moonlight after the last espresso” — warm editorial typography, quiet neutral surfaces, copper/coffee accents, cinematic café photography, generous breathing room, tactile controls, and an alternate after-hours theme. The experience should feel premium without turning every interaction into a loud animation.

**UX principles:** content first; interactions are meaningful and short; admin changes never require code editing; customer browsing never requires an account; and motion must remain usable on touch devices and for visitors who request reduced motion.

## Phase 1 — Visual system and responsive layout

- Establish consistent global colour tokens, type scale, spacing, border and surface treatments.
- Refine the home hero, editorial story sections, menu cards, offer cards, public information pages, and footer.
- Upgrade navigation, focus states, control feedback, card depth, image crops, and mobile spacing.
- Preserve the current client-side routing and plain browser-native deployment.
- Use the admin-configured brand colours as the light-theme baseline.

**Acceptance:** no horizontal overflow on mobile, clear focus states, legible type/contrast, no layout dependency on hover, and usable public pages with an empty menu.

## Phase 2 — Themes and tactile interactions (implemented)

- Persistent Light / Dark preference using local browser storage.
- Coffee-spill wipe when changing themes, with droplets and a brief colour reveal.
- Cursor-following halo and small coffee-drop trail on fine pointers.
- Magnetic motion on buttons and subtle pointer tilt on selected cards.
- Scroll-position progress indicator and back-to-top control.
- Scroll reveal with staggered cards and a short intro animation.
- Respect `prefers-reduced-motion` and disable cursor-only effects on touch/coarse pointers.
- Keep interactions optional: every page and control remains usable without these effects.

**Acceptance:** theme is preserved between visits; toggle is keyboard accessible; motion-reduction preferences avoid spill/reveal/cursor animations; no third-party animation dependency.

## Phase 3 — Navigation and admin workflow (implemented)

- Quick-jump command palette via **Ctrl/Cmd + K** or **/**.
- Keyboard navigation within the palette and Escape to close.
- Admin workspace strip showing quick navigation and content-workspace context.
- Quick-create actions for menu items, offers, and discount codes.
- Add routes for menu management, offers, discount codes, branding, content, tour, and access/activity.
- Keep admin session and database role checks in the existing protected route.
- Keep public content editing in shared settings instead of hard-coded per-page text.
- Support direct image upload to the public media bucket with an 8 MB limit; restrict upload/mutation operations to authenticated MOON staff.

**Acceptance:** customers can browse anonymously; admin routes still require a valid authorised role; changes persist in Supabase; no privileged database secret is shipped to the browser.

## Phase 4 — Content and promotions

- Manage menu items, prices, size variants, availability, featured status, allergens, tags, categories, category imagery, and publishing.
- Manage offers, image, type/value, schedule, status and terms.
- Manage public promotional codes with date windows, optional links to offers, discount display, minimum spend, terms and a planned usage limit.
- Manage global café identity, logo/favicon, palette, page copy, homepage/story/visit imagery, contact information, and tour steps.
- Keep all illustrative menu and offer records unpublished until MOON verifies them.

**Important product boundary:** promo codes are currently informational for in-café/direct orders. The website has no checkout, server-side validation of codes, usage counter, customer accounts, payment, or automatic discount redemption.

## Phase 5 — QA and release (current checks pass)

- Run JavaScript syntax checks and project safety/coverage checks through GitHub Actions.
- Confirm the Supabase migration is applied and security advisor returns no findings.
- Confirm a production Vercel deployment for the current commit reaches READY.
- Manually inspect the site on desktop and mobile, test the spill transition, command palette, admin forms, uploads, and theme persistence after the owner account is configured.
- Load approved menu prices, descriptions, legal offer terms, brand assets and café contact data before publication.

## Future enhancements — planned, not claimed as shipped

1. **Theme studio:** allow an owner to preview and save complete light/dark palettes, fonts, and contrast-checked tokens in the admin.
2. **Menu operations:** drag-and-drop ordering, bulk CSV import/export, low-stock/availability shortcuts, and scheduled menu changes.
3. **Promotions operations:** a redemption endpoint, usage counters and enforcement only if an order/checkout backend is added.
4. **Content workflow:** preview links, scheduled publishing, revision history and restore.
5. **Insights:** privacy-conscious page/menu/offer metrics without customer accounts.
6. **Ordering integration:** only as a separate opt-in project, with clear payment, order-status, privacy, and operational choices.

## Release gates

- Security: RLS remains enabled; no service-role/secret key in public code; upload mutation stays staff-gated.
- Content: demo data stays unpublished unless explicitly verified.
- Accessibility: keyboard, touch, visible focus, reduced-motion, readable themes, and command palette dismissal work.
- Performance: no additional framework or animation dependency; lightweight CSS and native event APIs are preferred.
- Operations: latest commit passes CI and Vercel reports READY; verify actual UI in a browser before calling visual QA complete.


## Visual interaction pass — October 30, 2026

- Desktop home hero now uses a taller asymmetrical composition with a full-bleed right image, larger title scale, and a quieter editorial footer note; tablet and mobile retain contained, stacked layouts.
- Interior page introductions now pair oversized titles with a separate description column on wide screens, aligning their rhythm to the content sections below.
- The first live offer is presented as a wider feature story, while remaining offers retain the card grid.
- Theme switching now has a longer liquid wipe, a growing splash ring, a moving light sheen, and a guard against overlapping toggles.
- The cursor's outer halo eases behind the pointer, expands into contextual VIEW / OPEN / TAP / THEME states, and adds a small click ripple. The centre dot remains immediate so the cursor still feels precise.
- Cursor effects remain desktop-only; reduced-motion settings disable extra ripple effects, and the editorial layout collapses cleanly on narrow screens.
- No library, paid asset, API, or external animation dependency was added.
