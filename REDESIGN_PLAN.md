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

## Digital menu book and bulk import (implemented)

- The public menu is generated from saved Supabase menu categories and items, not a manually maintained HTML page or a static image.
- A cover and contents page lead into category chapters; chapter names and their order follow the admin-managed categories.
- Desktop uses a two-page book spread with a central binding; smaller screens use single-page navigation with touch swipes and tap controls.
- Page changes use a restrained 3D leaf-turn animation. Keyboard arrows navigate the book, the contents jumps to chapters, and reduced-motion visitors get immediate page changes.
- Product rows retain the existing accessible product-detail dialog. Search and category filters update the page set without losing the underlying Supabase records.
- Print layout generates the full book page sequence rather than printing only the visible spread.
- MOON Control accepts a CSV template with English/Arabic item/category text, price/currency, image filename or URL, size variants, tags, allergens, featured and publication fields.
- Image filenames in CSV can be matched to multiple selected image files and uploaded through the staff-only `moon-media` bucket. A validate/preview step precedes import; missing categories are created as needed.
- Imported products stay unpublished unless publication is explicitly enabled and the row is marked `published=true`. Review real prices, translations, category mapping and image matching before public publication.
- The menu page's title/introduction are configurable under Pages & content; category and item forms hold the per-category and per-product copy/translations.

## Phase 5 — QA and release (current checks pass)

- Run JavaScript syntax checks and project safety/coverage checks through GitHub Actions.
- Confirm the Supabase migration is applied and security advisor returns no findings.
- Confirm a production Vercel deployment for the current commit reaches READY.
- Manually inspect the site on desktop and mobile, test the spill transition, command palette, admin forms, uploads, and theme persistence after the owner account is configured.
- Load approved menu prices, descriptions, legal offer terms, brand assets and café contact data before publication.

## Future enhancements — planned, not claimed as shipped

1. **Theme studio:** allow an owner to preview and save complete light/dark palettes, fonts, and contrast-checked tokens in the admin.
2. **Menu operations (partly implemented):** bulk CSV import with validation/preview, matching multiple product-image uploads and safe unpublished defaults is shipped. Remaining: drag-and-drop ordering, CSV export, low-stock/availability shortcuts, and scheduled menu changes.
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


# MOON 2.0 — Expanded rebuild blueprint

## Release scope and status

This roadmap separates code shipped in the current visual rebuild from future items that need owner content, extra backend work, or a separate business decision. All new front-end work in this pass remains dependency-free and is designed to fit the existing static/Vercel + Supabase project.

### A. Design language and art direction

**Implemented now**
- Larger editorial headlines, restrained microcopy, more breathing room, copper/sage accents, soft grain, and clearer typographic hierarchy.
- Asymmetrical, taller desktop home hero with a full-bleed image edge, layered caption, stamp and orbit motif.
- Split-column introductions on content pages; feature treatment for the first live offer.
- Five colour families across light and dark appearances: Moonlight, Espresso, Matcha, Rosewood, and Blue Hour.
- A responsive paper-inspired menu-book experience with cover and table of contents, category chapters, page numbers, desktop two-page spreads, mobile single pages, 3D page-turn transitions, searchable product entries and a print-ready page layout.

**Design rules**
- Use one hero statement per page, one primary action, one clear supporting action, and no unnecessary row of competing buttons.
- Prefer one expressive photo over numerous decorative boxes.
- Reserve copper/sage accent colours for active states, links, pricing, rules and small marks, not every surface.
- Use the display serif for story and product headlines, the sans serif for navigation, interface labels and descriptions.
- Keep section transitions consistent: editorial reveal, calm image motion, tactile focus feedback; avoid stacked effects that compete with the content.
- Maintain a single spacing scale and border/radius vocabulary across the public pages and admin.

### B. Full page-by-page composition

1. **Homepage:** cinematic image-led hero; short proof/brand strip; featured menu picks; story/offer editorial split; café visit band; purposeful footer.
2. **Menu:** printable paper sheet; product list with names, descriptions, price leaders and small image stamps; live search and category filtering; product details remain available through the current item interaction.
3. **Offers:** first published offer displayed as the feature story; remaining offers in the existing responsive grid; terms and dates kept readable.
4. **Story:** photo/text pairing, long-form narrative hierarchy and quote treatment; actual owner-approved story and photography still needed to make it feel unique.
5. **Visit:** address, hours, directions, contact routes and a supporting image grouped into a clear practical task area.
6. **Not found / empty states:** preserve an intentional brand voice and give a useful way back to menu or visit information.
7. **MOON Control:** retain the protected content-management workflow; use consistent theme tokens and provide quick access without confusing customer-facing and staff-only actions.

### C. Theme Studio and transition model

**Implemented now**
- Header-accessible Theme Studio with five swatch-led palette presets.
- Every preset has light and dark token sets.
- Palette and lighting preferences save independently in local storage.
- Palette changes use the coffee-spill overlay, expanding ripple, moving sheen and droplets.
- Day/night can still be changed with the original theme control.
- Rapid switches are guarded; the reduced-motion path uses an immediate change.

**Scope boundary**
- These presets are visitor-local: changing a palette in one browser does not update the café's brand settings for other visitors.
- A future owner-only Brand Theme Editor should be a separate, permission-checked workflow: preview tokens, check contrast, approve, publish the selected brand palette, and offer rollback.
- The project must not claim global theme publishing until the saved shared setting is wired through the database and the owner explicitly publishes it.

### D. Menu print experience

**Implemented now**
- Paper-colour surface and double-line frame.
- Editorial masthead and edition marker.
- Responsive two-column item list on larger screens and one-column list on mobile.
- Dotted line leaders between product names and prices.
- Product image tokens, item descriptions, category controls and live search.
- A Print Menu action and print-only stylesheet that hides the site chrome and prints the paper sheet.

**Print quality gates**
- Validate browser print preview at common paper sizes (A4 and Letter).
- Check colour and grayscale output; the sheet should still look clear if background printing is disabled.
- Avoid orphaned item rows across pages, maintain legible price alignment and keep the café name/currency visible.
- Keep demo prices visibly marked as sample/preview until the real list is verified.

### E. Cursor and micro-interaction system

**Already shipped across earlier passes**
- Smooth trailing outer ring with a precise centre dot.
- Context states for browsing cards and interactive controls, plus click ripple and sparse coffee-drop trail.
- Magnetic button response and subtle card tilt on desktop-class pointers.
- Coffee-spill theme transitions and scroll-linked UI feedback.

**Next refinements**
- Add a visible on/off preference for cursor decoration without removing normal pointer behaviour.
- Tune effect intensity for low-power devices and long pages; keep particles capped and avoid excessive DOM churn.
- Use card tilt only on large product/offer imagery; never apply it to dense text or form controls.
- Keep OS pointer and keyboard focus legible; never depend on the custom cursor to identify a click target.
- Touch devices get normal controls, not imitation hover behaviour.

### F. Photography and brand assets

- Gather approved high-resolution photos of signature drinks, desserts, the bar, seating, signage, team, and takeaway packaging.
- Choose crops per slot, use compressed responsive variants, and add descriptive alt text.
- Prefer actual brand photos over generic stock; no actual café photos have been supplied or fabricated as real assets in this release.
- Provide a square logo mark and horizontal wordmark, plus a favicon/og image consistent with the identity.
- Add a photo checklist to the launch task: rights/consent, file size, responsive crop, alt text, dark/light suitability, and mobile focal point.

### G. Admin and operating workflow

- Keep menu item/category/offer/code/content fields editable through MOON Control.
- Shipped in the public-launch upgrade: bulk CSV import with a preview/validation stage, optional multiple matching image files, automatic missing-category creation, size-variant support, Arabic columns and unpublished-by-default imports.
- Next planned: drag reorder, CSV export, scheduled publishing, draft comparison and revision restore.
- Theme Studio visitor preferences are not global brand settings. Next planned: an owner-only Theme Editor with draft/live distinction and contrast checks.
- Next planned: image library with search, reuse, cropping guidance and a warning for overly large uploads.
- Do not add a public customer login just to make the visual experience work.

### H. Accessibility, performance and stability

- Maintain visible keyboard focus, semantic controls, accessible dialog labels and Escape-to-close.
- Honor `prefers-reduced-motion`; provide an immediate theme-change path for those visitors.
- Disable custom cursor effects on touch/coarse pointers, keeping all content reachable without hover.
- Avoid animation frameworks and image dependencies when native CSS/JS can do the job.
- Check colour contrast for every palette in both modes; the palette's decorative swatch is not a contrast certification.
- Guard against multiple overlays, detached cursor nodes, stale timers, and accidental theme changes during navigation.
- Respect current security boundaries: no privileged Supabase keys in browser bundles, RLS remains enabled, media mutations stay staff-gated, and demo menu/offer records remain unpublished.

### I. Launch checklist and acceptance criteria

- [ ] Confirm real menu names, descriptions, prices, currency, category order, allergens and availability.
- [ ] Add approved café imagery and final logo/wordmark.
- [ ] Check desktop wide, laptop, tablet and narrow mobile layouts.
- [ ] Test every palette in both day and night modes; reload and confirm persistence.
- [ ] Rapidly switch themes and palettes to confirm the transition guard.
- [ ] Print the menu from Chrome/Edge and verify paper preview with/without background printing.
- [ ] Test search, category filters, empty states and product-detail modal.
- [ ] Keyboard test all dialogs and all page links; verify reduced-motion and touch fallback.
- [ ] Confirm no invented sample item, image or price is publicly treated as genuine.
- [ ] Run project checks and confirm the latest Vercel production deployment is READY.
- [ ] Perform a manual visual browser review. Automated source tests are necessary but do not prove rendered visual correctness.

### J. Later roadmap after the visual rebuild

**Phase 1 — Real brand kit:** approved photos, logos, final brand copy, launch-ready page metadata.

**Phase 2 — Owner theme editor:** preview and publish palette/font tokens for all visitors, owner-only access, revision/rollback and contrast feedback.

**Phase 3 — Menu publishing tools:** reorder items/categories, bulk import/export, seasonal scheduling and allergen/tag support.

**Phase 4 — Content preview:** shareable preview limited to authorized users, draft/live comparison, scheduled publish and undo.

**Phase 5 — Privacy-conscious insights:** aggregate page/menu/offer views without introducing unnecessary customer accounts or collecting sensitive data.

**Phase 6 — Optional ordering project:** only if requested, scope checkout, payment provider, order status, promo-code validation, redemption tracking, customer privacy and operational processes as a dedicated backend project.


## Focused usability rebuild — October 30, 2026

### Completed in this pass
- Retired the recurring top announcement in the public header renderer so it does not reappear across navigation or refreshes; removed its field from MOON Control branding settings.
- Rebuilt the menu page as paper-first. The oversized menu hero/intro panel is gone, and the dynamic item count now lives inside the paper masthead/intro. Search, category filters, live product data, item details, and Print Menu remain in place.
- Made the homepage's desktop hero more art-directed with a clearer type hierarchy, image-first composition, and more deliberate section rhythm; added stronger responsive overrides for story, offer, and visit sections.
- Added a READ cursor state for normal headings, paragraphs, labels and other readable copy. Text can respond to the pointer with a subtle theme-accent highlight rather than relying only on button/card cursor states. Interactive controls keep their OPEN/TAP/THEME states.
- Refined the admin sign-in layout with a more deliberate photo panel, stronger type, higher-contrast fields, visible focus states, and better mobile stacking.
- The login screen now explicitly tells administrators that no default username/password exists; use the privately created Supabase Auth account and assigned MOON role. Public registration must remain disabled as a setup step.
- Added source checks for the announcement removal, paper-first menu, text cursor state, homepage hierarchy, admin focus treatment, and setup guidance.

### Acceptance criteria for this pass
- The public header contains no announcement strip on any route or after reload.
- The /menu page shows the navigation followed by the printed menu; it must not render a second menu hero section.
- A plain heading or paragraph can trigger READ cursor behaviour on desktop, while links/buttons keep their distinct states.
- Mobile and reduced-motion visitors keep readable type and standard pointer/touch controls.
- Admin sign-in remains Supabase-backed; no default credential is invented and no authorization bypass is introduced.
- Vercel deployment status is READY and project quality checks remain green; real-browser visual QA still must be done on actual desktop/mobile displays.


## Research-backed V2 blueprint

This file records earlier redesign milestones. The broader next-generation plan, including cursor-driven wave typography across all text categories and the complete V2 page, theme, admin, performance and accessibility design, is now in [MOON_V2_PLAN.md](./MOON_V2_PLAN.md).


## Bilingual Arabic support and drink-motion update — October 30, 2026

### Shipped in this pass
- Added a persistent English / Arabic language switch in the public header and admin/sign-in surfaces.
- Switching language sets document lang and dir, and applies an RTL layout across navigation, hero content, paper menu, product entries, offers, footer, theme studio, admin pages, modals and sign-in.
- Added an Arabic UI phrase dictionary for the main public pages, common sample items, admin workflows and status labels.
- Added explicit Arabic content fields for editable page copy plus product names/descriptions, category names/descriptions, offer title/description/terms, and promo-code title/description/terms.
- Updated public product, category, offer and promo-code rendering to prefer the actual saved Arabic content when Arabic is selected. English fallback remains if the corresponding Arabic field is empty.
- Applied database migration 20261030020000_add_arabic_content_fields.sql to add optional Arabic content columns to menu items, categories, offers and promo codes.
- Enhanced theme and palette transitions with a liquid coffee wash and a capped set of 30 travelling droplets. Language switching uses a shorter drink-like splash (26 droplets on desktop, 12 on touch-first devices).
- Added transition locks so palette, Day/Night and language effects do not overlap; reduced-motion changes are handled while the page is open.
- Added source-level checks for Arabic direction, content columns, content-saving paths, transitions and RTL styling.

### Arabic launch guidance
- The switch and RTL framework are implemented, but MOON's real custom page copy and menu items still require Arabic text to be filled into the new optional Arabic fields in MOON Control. Known standard interface labels and demonstration copy have built-in Arabic strings; arbitrary owner-entered text is not automatically translated or guessed.
- Use Arabic typography from local/system font stacks for a non-blocking initial render; no external font request or paid service was added.
- Review Arabic numeral/currency presentation, mixed Arabic/Latin product names, punctuation and menu price alignment in a real browser before launch.


- Extended bilingual editing to first-visit tour step titles and body copy. The tour now renders its saved Arabic variant when available, and an additional database migration adds the optional title_ar/body_ar columns to tour_steps.


## MOON operations and stability update — October 30, 2026

### Shipped
- Replaced the initial logo/progress loader and admin session loader with a custom coffee cup SVG, three moving steam trails, a subtle floating ceramic cup, and a tap-to-stir swirl.
- Added a focused worker dashboard. Owners and managers retain content and promotions tools; workers only get published items plus an availability toggle.
- Migrated the role model to Owner, Manager, Worker. Existing admin profiles became managers and existing editor profiles became workers. Owners are the only rank allowed to assign/change ranks; managers can invite and remove workers only.
- Added an email invitation workflow through a JWT-protected Supabase Edge Function. The service-role/secret key is read only inside the Edge Function; the browser sends the current user's JWT.
- Added server-side checks for invitation, promotion/demotion, staff removal, presence, and published-item availability updates.
- Added staff last-seen timestamps and a team table with rank, invite/first-sign-in status, role controls, and removal controls.
- Enabled Realtime publication for all café/admin tables.
- Added a public-only content-version table plus database triggers. A visitor receives an update signal even when a menu item is unpublished or deleted (the row itself is never sent as a public broadcast).
- Added a separate authenticated staff-access version table/trigger so live sessions notice rank changes and removals without revealing the team directory.
- Split public and authenticated staff subscriptions; drafts, profiles, and audit logs are excluded from anonymous subscribers.
- Debounced live refreshes, guarded overlapping fetches, queued changes during editing, and protected in-flight saves from UI rerenders.
- Added sentence-level pointer position styling for headings and paragraphs without wrapping/replacing text nodes; the effect is mobile-safe and reduced-motion-aware.
- Added regression checks covering the cup loader, role hierarchy, Edge Function gates, Realtime signals, and form-preservation safeguards.

### Invite setup
- Supabase Auth must be configured to send invitation email (custom SMTP is recommended for reliable production delivery).
- Set the Edge Function secret MOON_INVITE_REDIRECT_URL to https://moon-cafe-ten.vercel.app/moon-control.
- Add that URL to the Supabase Auth redirect allowlist. Without the secret, Supabase falls back to the configured Site URL.

### Verification boundary
- JavaScript/source checks and database constraints/publication/function state can be verified automatically.
- Real email delivery, accepted-invitation flow, and visual/timing QA on actual phones/desktops still require an end-to-end browser test with a real invited address.
