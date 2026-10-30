# MOON V2 — The Living Editorial Café
## Research-backed visual, interaction, product and engineering plan

**Status:** Proposed for implementation  
**Research reviewed:** 30 October 2026  
**Scope:** Complete public-site redesign, text-led interactions, paper menu, transitions, themes, admin, content operations, performance and launch quality.  
**Budget rule:** Free-first. Use the existing project, browser-native features, self-hosted assets and free tools. No paid website-builder components or recurring animation service is required.

---

## 0. Executive direction

MOON V2 should feel like an independent café brand directed by a small, excellent design studio—not a generic café template with extra effects added afterward.

The creative idea is **THE LIVING EDITORIAL**: an atmospheric café identity built from deep espresso, tactile paper, roasted copper, warm photography, oversized typography, fine print-like rules, and text that subtly moves in response to the visitor. The site should feel quiet at rest, physically responsive when explored, and completely clear when someone needs a menu, price, address or opening hour.

The interaction brief is deliberately stronger than “make the buttons move.” Typography is part of the experience. Moving the cursor across a headline should send a little wave through the letters; moving it across ordinary copy should make the line respond; menu names and prices should have tactile feedback; navigation, labels, footer links and calls to action should all share the same responsive language. Effects must be coordinated rather than independently noisy.

### The core principle

**The content remains calm until the visitor touches it. Then the site answers.**

- At rest: beautiful, readable and composed.
- On pointer movement: nearby letters flex, rise or ripple; the cursor has intent.
- On click: a short, precise response confirms the action.
- On navigation: the outgoing and incoming page feel connected without showing a blank screen.
- On mobile or reduced-motion settings: the experience stays attractive and useful without hover-dependent tricks.

This is a full design-system and experience rebuild, not a new framework rewrite. Preserve the existing vanilla JavaScript, CSS, Supabase and Vercel architecture initially. Revisit the stack only if profiling proves the existing one cannot meet the requirements.

## 1. Professional reference research

These are references for particular decisions, not templates to copy. The proposed MOON design should remain original.

### 1.1 Café and coffee-brand references

| Reference | What stands out in the research | What MOON should learn |
|---|---|---|
| [La Cabra](https://lacabra.com/) | The site separates coffee, subscriptions, shop, learning/brew guides, sourcing and locations into clear paths, then gives featured releases a strong product-and-story presentation. The site presents imagery, names, origins, formats and prices together in its latest-release area. | Use editorial storytelling without hiding practical routes. MOON needs a menu, current offers, story and visit information that people can find immediately; any future shop/ordering path should be a separate intentional journey. |
| [Onyx Coffee Lab](https://onyxcoffeelab.com/) | A strong coffee identity meets sensory tasting language and practical utilities such as “Find My Roast,” brew guidance and a grind calculator. A recurring listening/trending treatment gives the brand a living rhythm. | Give menu descriptions personality through concise sensory notes; use one restrained moving ticker or “now at MOON” feature, not a collection of unrelated effects. Future utilities should solve real customer questions. |
| [NORI Coffee concept by North Studio](https://northstudio.london/work/nori-coffee) | A 2026 speciality-coffee concept connects brand direction, warm editorial design, responsive UX and the ordering journey. It is explicitly a concept project, useful as design reference rather than evidence of a live production build. | Make the visual story and customer path reinforce each other. Treat each section as a step in a visit, not just a portfolio of cards. |
| [Café Seventy Two case study by Theepa Studio](https://theepa.studio/projects/cafe-seventy-two-website/) | A 2026 café project describes a ticker tied to the café’s day, cut-out product photography, a compact brand system and a one-hand-friendly mobile journey. It documents a six-page site and motion system. | Consider time-of-day content only when real opening-hours data is known; give mobile visitors a direct menu/visit path; document component motion and breakpoints instead of styling every screen ad hoc. |
| [Nivo Digital café website roundup](https://nivo.co.uk/inspiration/best-cafe-websites/) | The roundup highlights minimalist, monochrome design, a well-organised menu, refined typography, cinematic visuals and story content as distinct approaches across café brands. | Keep the menu readable and fast, use genuine café photography when available, and let the chosen brand voice—not decorative UI volume—create distinction. |
| [HubSpot coffee-shop website roundup](https://blog.hubspot.com/website/coffee-shops-websites) | The roundup contrasts personality-led sites with practical needs: menus, locations, opening hours, ordering routes and contact information should remain easy to find. It describes storytelling-led video, simple menu/ordering experiences, and café sites with strong identity. | A highly expressive site still has to answer: What can I get? How much is it? Where is the café? Is it open? How do I contact it? |
| [Elias Studio coffee-shop references](https://www.elias.studio/en/blog/post/top-30-des-meilleurs-site-internet-de-coffee-shop) | The roundup frames strong café websites as an extension of the space, using photography, story and atmosphere alongside the menu. | The MOON visual identity should create a sense of place while keeping utility within reach. |

**Takeaway:** MOON should combine the clarity of a professional hospitality site with the responsive typography of a creative-studio site. Do not let either side overpower the other.

### 1.2 Interactive typography and cursor references

| Reference | Interaction pattern | MOON V2 application |
|---|---|---|
| [Wave Text FX](https://www.framer.com/marketplace/components/wave-text/) | Character-level cursor wave, line-specific interaction, adjustable intensity and stagger. The listed component is paid. | Borrow the interaction principle, not the paid component: MOON’s headline and body text should be animated by code we own and can tune. |
| [Wave Hover Text](https://www.framer.com/marketplace/components/wave-hover-text/) | Describes liquid cursor distortion, folds/ripples, blur and an explicit static-renderer fallback. | Use a low-cost DOM/CSS wave by default. Reserve true fluid distortion for one optional hero effect only if measured performance and fallbacks are good. |
| [Variable Fonts](https://www.framer.com/marketplace/components/variable-fonts/) | Text changes font weight/style in response to hover. | Use variable-font axes or controlled weight changes for type that seems to react to pointer distance. |
| [Scattered Grid Text](https://www.framer.com/marketplace/components/scattered-grid-text/) | Cursor pushes a field of dots away and a click sends a ripple; it describes semantic text backing for accessibility. | Use as inspiration for an occasional “coffee grounds” or letter-particle moment—not a permanent effect on every paragraph. |
| [Heco interaction showcase](https://www.awwwards.com/inspiration/heco) | A wave-like visual creates a fluid, art-directed page surface while the message stays minimal. | A single abstract wave should support the MOON identity in the hero/footer; do not decorate every section with competing motion. |
| [GSAP SplitText documentation](https://www.gsap.com/docs/v3/Plugins/SplitText/) | Splits content into lines, words and characters for staggered text animations, with responsive re-splitting support. | If useful, use a managed text-splitting layer for type animations while preserving the original readable copy for assistive technology. |

The listed Framer wave/distortion components are inspiration references, not dependencies to purchase. A component listing’s performance claims are not a guarantee for this website; MOON must benchmark its own implementation.

### 1.3 Performance and accessibility references

- [GSAP’s official repository and license statement](https://github.com/greensock/GSAP) says the full toolset, including plugins previously sold through Club GSAP, is now free for commercial use. It is a viable optional tool, but the plan does not require GSAP if native CSS/JavaScript delivers the result with less complexity.
- [MDN: high-performance CSS](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS) recommends avoiding unnecessary animation and preferring compositor-friendly properties such as transform and opacity where practical.
- [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) describes a repaint-synchronised callback that pauses in many background-tab situations.
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion) explains how to replace or reduce motion when a visitor requests it.
- [MDN: Canvas accessibility](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) warns that canvas text is a bitmap and is not exposed like semantic HTML. Important text must remain accessible HTML.
- [W3C/WAI: contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) defines 4.5:1 contrast for normal text and 3:1 for large text at WCAG AA.
- [W3C/WAI: target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) defines a 24 × 24 CSS pixel minimum subject to exceptions.
- [web.dev: Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) describes “good” targets: LCP at or below 2.5 seconds, INP at or below 200 milliseconds, and CLS at or below 0.1, assessed at the 75th percentile.

## 2. Signature art direction

### Working title: MOON — A little movement

The identity has three layers:

1. **Atmosphere:** espresso-dark surfaces, paper hues, copper highlights, warm photography and small print-like details.
2. **Editorial composition:** oversized display type, asymmetric image crops, clear section rhythm, visible spacing and deliberate typography.
3. **Kinetic response:** a pointer field that makes type, images and controls feel physically present without constantly demanding attention.

### Visual ingredients

- **Display type:** a high-character serif for headlines, story titles and menu names.
- **Interface type:** a legible sans serif for navigation, prices, controls and information.
- **Type behaviour:** variable weight/width where supported; character wave/tilt where helpful; line-level colour/underline response for long copy.
- **Colour:** deep roasted brown, creamy paper, copper/amber accent, muted olive and restrained blue-hour/rosewood options. Presets should feel like one brand in different lighting—not five unrelated websites.
- **Surfaces:** paper grain at very low contrast, fine rules, large photo frames, small labels and a limited radius system.
- **Photography:** original drinks, pastries, interior and counter photography should ultimately replace stock images. No asset may be presented as a genuine MOON product or interior photo until approved.
- **Motion:** soft at rest; tactile on hover; concise on click; smooth through route changes; never make the visitor wait to read.

### Avoid

- Announcement strips that keep reappearing or occupy precious first-screen space.
- A giant menu page hero before the actual menu.
- Excessive cards nested inside other cards.
- Permanent glows, particles, blurred glass and animated gradients everywhere.
- Multiple smooth-scroll controllers, competing cursors or global CSS that accidentally changes the admin and public site the same way.
- Loading screens that hide a fast site just to look premium.
- Distortion that makes text hard to read or moves a price away from its product.

## 3. Global design system

Create reusable design tokens and use them on every public page and in the admin workspace.

### 3.1 Tokens

- Colour tokens: page background, paper surface, elevated surface, primary ink, muted ink, accent, accent-soft, border, focus, success, warning and error.
- Typography tokens: display, editorial, interface, small-label and price.
- Spacing scale: compact navigation; standard text rhythm; wide editorial sections; mobile-specific page gutters.
- Shape scale: printed rules and square-corner paper surfaces; soft image frames; pills only for controls that benefit from them.
- Motion tokens: fast feedback, medium transitions, slow editorial reveal, spring/damping, wave range, cursor lag, scroll reveal distance.
- Layer tokens: sticky header, menus/dialogs, cursor overlays, theme spill and toasts.
- Breakpoints: wide desktop, compact desktop/laptop, tablet, mobile and narrow mobile. Use content-driven breakpoints rather than assuming only a few device sizes.

### 3.2 Shared components to design once

- Public header, navigation and mobile drawer
- Theme Studio
- Footer and contact blocks
- Editorial hero
- Image-and-story split
- Feature offer
- Product card and product detail
- Paper-menu masthead and category block
- Menu item price row
- Empty state, sample-data notice and error message
- Print sheet
- Motion text wrapper
- Cursor layer
- Route transition layer
- Admin sign-in form, sidebar, mobile navigation, status message, input, table, empty state and confirmation dialog

Each component needs a normal, hover, focus, active, loading, disabled, reduced-motion and mobile state wherever appropriate.

## 4. The flagship cursor and typography engine

This is the defining interaction of V2. It should be developed as a small, reusable motion system—not a collection of unrelated pointer handlers.

### 4.1 The main effect: Kinetic Type Field

Move the pointer over any readable text block and the text responds locally. The response travels through the line like a small wave in coffee, with intensity based on proximity and pointer velocity.

**How it should feel**
- Letters close to the pointer rise, tilt or shift by a few pixels.
- Neighbouring letters follow with a short delay, making a travelling ripple rather than a rigid block move.
- The strongest response is near the cursor; it decays smoothly along the line.
- As the cursor leaves, text returns to its original position with a short, damped settle.
- The effect follows the selected theme, so light mode may use a restrained ink/copper response and dark mode an amber highlight.
- The cursor should not cover the glyph being read; a small halo can lead or trail, while the text wave is the primary feedback.

**Every text category participates**, at a tiered intensity:
- Hero headline: strongest letter-level wave and optional variable-font weight change.
- Section headings and pull quotes: pronounced but brief wave.
- Navigation, buttons and interactive labels: short stagger or baseline ripple that confirms the target.
- Product name and price: paired response, keeping the product-to-price relationship intact.
- Ordinary paragraph/body text: a gentler, line-level wave with a narrow active region and small displacement.
- Footer text, microcopy and captions: subtle colour/underline or small baseline response so the footer does not feel inert.
- Theme/dialog text: modest response; effects never compete with a live form or palette selection.

The default interaction should not distort an entire page at once. It should affect the text near the visitor and release it immediately when the visitor moves away. That gives the sense that all text is alive without turning the page into a shaking wall of letters.

### 4.2 Four motion intensities

1. **Ink:** colour or underline sweep. Used on long copy, legal details and small footer text.
2. **Ripple:** a 2–4 px line/character wave. Used on paragraph blocks and menu item names.
3. **Kinetic:** character lift, slight rotation and optional variable-font weight. Used on titles and feature copy.
4. **Signature:** stronger local liquid distortion/reveal. Used sparingly on the main hero headline and one brand statement, not all headings.

Motion ranges are initial design targets, not fixed implementation values. Calibrate in an actual browser and choose the smallest effect that is clearly visible while staying readable.

### 4.3 Cursor states and vocabulary

The centre dot stays accurate. The outer ring trails with gentle easing and changes role based on target:

- **READ:** plain copy or headings; displays a small ring and triggers the nearby text wave.
- **OPEN:** normal navigational links.
- **VIEW:** item, offer or image that opens details.
- **THEME:** Theme Studio or light/dark switch.
- **PRINT:** print control on the paper menu.
- **DRAG:** only for a truly draggable control, never a decorative card.
- **TAP:** buttons and other actions.
- **DEFAULT:** minimal halo when not over a meaningful target.

The label remains brief and is not required to operate the element. Keep the regular OS pointer and clear focus styles; the custom cursor is decorative feedback, not a replacement for native input.

### 4.4 The wave algorithm and DOM architecture

Recommended build approach:
1. Keep the actual text available as semantic HTML.
2. Add animation only to a managed set of text elements: headings, paragraph blocks, menu entries and labels.
3. Split the animated representation into characters/words/lines where appropriate. Preserve a single accessible reading string so a screen reader does not announce each character separately.
4. Track pointer position and velocity once, using one animation loop while active.
5. Compute proximity and decay only for the currently hovered/nearest visible line, rather than querying every letter in the entire page on every mouse event.
6. Use transform and opacity as the default animation properties; avoid repeated layout reads/writes and animated font-size changes.
7. Reset effects on pointer exit, route change, visibility change, disabled setting or reduced-motion preference.
8. Make initialisation idempotent so re-rendering a vanilla-JS route cannot duplicate wrappers, listeners or animation loops.
9. Provide a graceful fallback if text splitting fails, the font has no variable axes, a browser lacks an effect, or animation is turned off.

Do not render important copy only on canvas. Canvas may be considered for an optional decorative distortion layer over a readable HTML headline, but semantic content and zoomable accessible text must remain in the DOM. The first release should prove the DOM/transform version before attempting any shader/WebGL work.

### 4.5 Related cursor interactions

- **Magnetic buttons:** buttons move only a few pixels toward the pointer, then return smoothly. No magnetic movement on form controls or dense navigation.
- **Photo breathing:** a hover can zoom a photo slightly and move its highlight/focal point. The photo cannot shift layout or cover neighbouring content.
- **Coffee ripple on click:** one small ripple around the click target; throttle and cap live elements.
- **Coffee-grain trail:** optional, very sparse and short-lived; a user-toggleable decoration, not a continuous particle emitter.
- **Image peek/reveal:** optional cursor-positioned reveal on one large hero/campaign image, with normal static imagery as fallback.
- **Section response:** major visual sections may react to pointer proximity through background/tint. Never cause an entire row of text to jump while the visitor is trying to read.

### 4.6 Controls for visitors

Add a small “Motion” section within the Theme Studio:
- Expressive — full mouse and type response
- Calm — softer type waves, no trails or card tilt
- Off — standard pointer and simple CSS hover states

Persist the preference locally, and never override an operating-system reduced-motion request. On touch screens, use brief non-blocking tap/scroll feedback rather than pretending hover exists.

## 5. Route transitions and motion grammar

All transitions should share a small vocabulary so the site feels like one system.

### Route transition
- The current page fades/slides out slightly while the next page enters with its first meaningful content.
- Preserve scroll-to-top behaviour, browser back/forward and direct deep links.
- Avoid a white flash or reloading the entire document when only the vanilla-JS route changes.
- Use the View Transitions API only behind feature detection and a clean fallback; transitions should not trap focus or announce duplicate text.
- Keep route transitions short enough that someone looking for the menu does not feel delayed.

### Page entry
- Reveal content in visual groups: title, intro, main content, supporting details.
- Use a small stagger on major headings; do not animate every paragraph from zero opacity or make text invisible until a scroll trigger fires.
- Animate image crops/position with gentle transforms, not layout changes.
- Use scroll reveals only for elements near the viewport and avoid replaying the entire page after every navigation.

### Theme changes
- Preserve the coffee-spill wipe as MOON’s signature, with a controlled radial expansion and a clear point of origin.
- Avoid stacking the palette spill, route transition, image reveal and text wave simultaneously. Give effects a priority/order.
- Block double-triggered switches, reset on navigation and honour reduced motion.
- The selected palette and Day/Night remain independent local visitor preferences until an owner explicitly publishes a global brand palette.

### Scroll behaviour
- Keep normal browser scrolling as the default. A “smooth” feel should come from paced reveals and direct feedback, not hijacking the scroll wheel.
- A progress indicator can be present but quiet.
- Optional image parallax should be subtle, capped and disabled on touch/reduced-motion paths.
- No mandatory intro animation or long preloader.

## 6. Homepage: complete composition

Rebuild the entire homepage as a designed sequence, not a long gallery of generic cards.

### Section 1 — Opening stage
- A confident editorial headline, preserving owner-editable copy.
- Large, high-quality café/coffee image with a distinctive crop.
- One primary CTA to Menu; a secondary CTA to Offers or Visit.
- A few quiet brand micro-labels.
- Kinetic Type Field applied to the headline, with the strongest effect in the site.
- A small motion signifier to invite scrolling without blocking content.

The first screen should answer what MOON is and what the visitor can do. At laptop resolution, the core action and some useful product imagery should fit without requiring a long scroll.

### Section 2 — Signature ticker
A restrained horizontal band with rotating/static content such as “coffee / slow moments / baked things / made with care”. It may scroll slowly on desktop but must pause or become static with reduced motion and on smaller devices. It is a brand detail, not another announcement bar.

### Section 3 — “The menu, by mood”
- Introduce 3–4 actual published favourites or categories.
- Make item photos large enough to make the drink recognisable.
- Names, short descriptors and prices stay readable and respond to the cursor.
- Card interactions show the product details, not just decorative movement.
- Link clearly to the full paper menu.

### Section 4 — Offer feature
A single strong offer image/story, if an active verified offer exists. Otherwise use a brand/story feature; do not fabricate an offer or price. The first real offer may be large; subsequent offers stay in a consistent grid.

### Section 5 — Story as a visual spread
- A two-column photo/text spread on desktop.
- A strong pull quote or short brand statement.
- Real interior/people/coffee images when approved.
- No oversized box of paragraphs; typography and imagery should make the story feel editorial.

### Section 6 — Plan your visit
- Address, current opening hours, phone/WhatsApp/Instagram and directions if known.
- A very clear Visit action.
- If location or hours are absent, show a modest setup/empty state on the admin/preview path; never make up details.

### Section 7 — Footer
- Strong wordmark, short brand line, useful routes and real contact information.
- Footer items participate in the cursor type system.
- Keep all text and links legible; no tiny grey microcopy as the only carrier of important information.

## 7. Menu: the printed paper experience is the product

The menu route must not repeat the homepage hero or display the current huge “The menu.” intro before the actual menu. It should start with the navigation and move directly into a beautifully designed paper sheet.

### 7.1 Screen layout

- The paper sheet starts within a compact top margin beneath the header.
- The sheet includes the café wordmark/mark, “Menu”, currency, date/edition only if useful, and the print action.
- A lightweight divider/ornament, category navigation, then the actual product list.
- Use paper texture only very subtly; don't make body text look aged or reduce contrast.
- Page background and sheet colour contrast enough that the paper edges are clear.
- On narrow devices, the paper border remains inset and does not squeeze the text.

### 7.2 Menu structure

- Keep searchable products, active category filtering, item detail access, price variants, availability and published flags connected to the current data model.
- On “All menu”, group products by the existing category order; show the category name and optional description as a section heading.
- Each product row reads like a designed menu line: product name on the left, dotted leader, price aligned to the right; short description underneath or alongside.
- A thumbnail is optional and small. A real menu is not an image-only PDF; prices/names remain searchable, selectable and responsive.
- Category selector is a practical navigation tool, not a decorative row of oversized pills. For long menus, optionally show sticky category navigation without obscuring the header.
- Search updates the count and sections without resetting scroll position or making the paper header jump.
- When there are no published items, show a concise empty-state message within the paper. Do not fill the public menu with example prices.

### 7.3 Text interaction on the menu

- Item name: a small cursor-driven letter wave.
- Price: a tiny linked response with the name, but it remains anchored and readable.
- Description: low-intensity line ripple when hovered.
- Category label: compact underline/weight response.
- Clicking an item opens a clean detail sheet/modal with image, description, variations, price and availability. The detail view needs a close button, Escape support, proper focus handling and a mobile-friendly layout.

### 7.4 Print layout

The Print Menu button should produce a true printer-ready sheet:
- A4 and US Letter tested in browser print preview.
- Navigation, floating cursor, theme controls, search, categories and site footer are hidden where appropriate.
- Currency, names and prices remain clear in colour and grayscale.
- Product rows do not split awkwardly across pages; printed headings repeat where practical.
- Keep the paper look without requiring background-ink printing.
- A PDF export is a later optional deliverable, only after browser print output is reliable.

## 8. Offers, Story, Visit and auxiliary pages

### Offers
- One featured active offer when one exists.
- Other offers form a calm, consistent grid with image, clear title, price/discount, dates and terms.
- If no offers are published, show a designed, short “Nothing new brewing yet” state with the menu CTA.
- Promo codes are not advertised as automatically redeemable unless server-side validation/redemption is actually built.

### Our Story
- More editorial than the homepage: title, approved image, copy that breathes and one pull quote.
- Scrolling reveals a story in meaningful sections, not a pile of animated blocks.
- Cursor gives the headline and pull quote kinetic type; body copy uses the gentle version.
- Admin editing remains available. Empty/missing content must not become a broken image or fake founder story.

### Visit
- Practical info leads: address, hours, directions, phone, social and message links if provided.
- Imagery reinforces place/atmosphere but doesn't take over the information.
- Use a clear location action. If a map embed is added later, load it only when requested or near the viewport and ensure there is a text address alternative.
- Keep tappable actions large and spaced on mobile.

### Empty/error/accessibility states
- Design zero products, zero offers, broken image, failed database load, missing contact details, unavailable item, failed sign-in and expired session states.
- Errors use direct language and a helpful next step.
- Reduced-motion or cursor-off mode must not create an empty or visibly unfinished page.
- Every modal and menu has Escape/click-away behaviour where safe, visible focus, semantic button/link roles and screen-reader labels.

## 9. Theme Studio V2 and brand appearance management

### Visitor Theme Studio
Keep five palette options as an expression of one brand: Moonlight, Espresso, Matcha, Rosewood and Blue Hour. Refine each so it shares typography, borders, spacing and motion tokens rather than merely changing a few CSS variables.

Every palette needs:
- Light and dark surfaces.
- Accent and muted text combinations with contrast checks.
- Paper-menu surface tokens.
- Link/button/focus/error/success states.
- Signature cursor colour.
- Menu print styles independent of screen dark mode.
- Persistent user-local selection and a safe fallback.

### Owner theme control — separate feature
A visitor-local theme is not the same as the café's published brand appearance. A future owner-only Theme Editor should:
- Preview palette/font tokens on a draft site.
- Run contrast checks before publication.
- Show the public view and admin view without publishing early.
- Publish to shared settings only after an authenticated owner confirms.
- Support rollback to the prior shared theme.
- Never let a public visitor change shared brand settings.

### Motion settings
Visitors can choose expressive/calm/off, but operating-system reduced motion is always respected. The setting affects cursor trails, type waves, image parallax, scroll reveals and route transitions in a coherent way.

## 10. MOON Control and admin sign-in redesign

Keep the existing security model and database. Improve the admin experience as its own product.

### Sign-in page
- Strong split composition with a restrained café image and a clearly readable sign-in panel.
- Better hierarchy for heading, explanation, email/password, submit button, error feedback, loading and expired-session messaging.
- Clear “Return to public site” route.
- No public registration link, sample credentials or invented default login.
- Explicit setup-state message if Supabase is not configured or there is no provisioned owner.
- Password reveal may be added with accessible labeling; never prefill a password or persist it.
- Authentication must still be validated through Supabase and the assigned MOON profile/role.

### Dashboard
- A clear sidebar on desktop and compact navigation on mobile.
- A top-level “View public site” action.
- Status row that distinguishes preview mode, database connection, draft/published content and owner setup.
- Useful overview metrics only when backed by real data; don't show invented analytics.
- Empty states that guide the owner to create the first real menu item or offer.

### Content editor
- Menu items: image, name, category, description, price/variants, availability, publish status and sort order.
- Categories: order, name, description and optional image.
- Offers: title, image, actual price/discount, dates, terms and publish state.
- Branding/content: headline, story, theme tokens, favicon/logo, approved photos, café address, hours and contact routes.
- Draft/publish state should be obvious.
- Image previews and alt-text fields should be included.
- Keep existing RLS, staff-only media upload rules and owner role boundaries intact.

### V2 admin roadmap
- Preview changes before publishing.
- Drag-to-reorder categories/products with keyboard-operable alternatives.
- Bulk import/export using CSV after validating fields and currency.
- Revision history and restore.
- Theme draft/live publishing.
- Content status and missing-field warnings.
- Optional privacy-conscious aggregate insights, only if defined and actually implemented.

### Owner-account prerequisite
At research time, the connected Supabase project was verified to have zero Auth users and zero profiles. That means there is no existing owner login to reveal. The owner must be created privately through Supabase Auth, public sign-ups should be disabled, and the owner role must be assigned through the project's secure profile process. No password should be shared in chat. V2 must explain this honestly on the sign-in page rather than pretending a default credential exists.

## 11. Technical and performance architecture

### 11.1 Keep the present stack by default
- Static HTML entry.
- Vanilla JavaScript modules.
- CSS design system.
- Supabase for published content and owner data.
- Vercel for deployment.
- No new paid service is required.

### 11.2 Animation dependency decision
First, prototype the type field with native CSS, transforms and a small requestAnimationFrame controller. If SplitText timelines, responsive line splitting and coordinated route transitions prove substantially more reliable with GSAP, add a pinned GSAP dependency; the full GSAP toolset is currently free for commercial use per its official repository statement. Do not buy Framer Marketplace effects. Do not load a large third-party bundle just for one hover underline.

If GSAP is used:
- Pin a known version and include it deliberately rather than making the site depend on an unversioned remote script.
- Use SplitText only where needed.
- Ensure original text remains accessible and responsive line splitting works after font/viewport changes.
- Clean up instances/timelines when a route or setting changes.
- Never run two animation engines against the same DOM element.

### 11.3 Lifecycle design
The current app uses client-side route rendering. V2 needs one motion-controller lifecycle:
- Set up after public route render.
- Initialise components idempotently after a route render.
- Tear down route-specific timelines/observers and clear classes/styles before the next route.
- Use one pointer listener and one rAF loop, not a listener for each text character.
- Suspend pointer animation when the tab is hidden, cursor setting is off, reduced motion is active or there is no fine pointer.
- Avoid repeatedly observing every mutation without a clear route lifecycle.
- Bound any trail/ripple elements and reuse nodes where appropriate.

### 11.4 Image and font performance
- Use approved images with responsive sizes and compressed AVIF/WebP where supported.
- Give images fixed aspect-ratio containers to prevent content jumps.
- Lazy-load offscreen images; prioritise the hero image only if it is actually the largest first-screen asset.
- Include dimensions/aspect ratio for product imagery.
- Limit font families and weights; consider a variable font to enable weight/width animation without downloading multiple files.
- Consider self-hosting fonts after confirming the license and loading behaviour.
- Avoid background images for content where meaningful alt text or eager prioritisation matters.

### 11.5 Animation rules
- Prefer transform/opacity for movement and fades.
- Don't animate width, margin, top/left, font-size or heavy shadows on every frame.
- Avoid persistent backdrop filters across large surfaces.
- Use CSS transitions for simple state changes; use JavaScript timelines only where coordination is needed.
- Use requestAnimationFrame for pointer interpolation, not setInterval.
- Use visibility/IntersectionObserver to activate scroll effects only near the viewport.
- Use will-change only when profiling demonstrates a need.
- No scroll hijacking or automatic audio. Sound is out of scope unless explicitly requested and user-controlled.

## 12. Accessibility and inclusive interaction

The creative experience must work with assistive technologies and devices.

- Preserve semantic HTML, focus order and keyboard operation.
- An animated-text layer must not cause screen readers to announce one character at a time; expose the full original phrase as the accessible name/content.
- Keep a visible normal pointer; the decorative cursor is optional and never changes how actions are triggered.
- Use clear focus states across the five palettes and both light/dark modes.
- Meet WCAG AA text contrast targets where applicable: at least 4.5:1 for normal text and 3:1 for large text.
- Aim for generous touch targets; WCAG 2.2 uses 24 × 24 CSS pixels as a minimum subject to exceptions, and important controls should be larger when practical.
- Honour prefers-reduced-motion and test it manually.
- On touch screens, replace hover-only effects with brief non-blocking tap/scroll feedback.
- Ensure print output is legible without screen effects or background printing.
- Avoid flashing effects, high-frequency oscillation and large spatial motion.
- Test keyboard-only navigation, screen-reader announcements for menu filters and item details, zoom, contrast and mobile layout.

## 13. Data integrity and operating rules

- Public menu contains only published, accurate items.
- Sample/empty menu state must tell the truth—never invent prices or offer terms to make the layout feel full.
- Real café name, location, opening hours, currency, menu data, allergens and imagery need owner confirmation before launch.
- Paper menu remains accessible and searchable HTML, not a single image.
- No fake checkout, online promo-code redemption, order tracking or analytics should be implied.
- Keep Supabase service-role/secret keys out of public code.
- Keep RLS enabled and preserve existing storage write policies.
- Owner theme publication needs database authorization; it cannot be done by simply saving a CSS variable in the visitor's browser.

## 14. Implementation phases

This is a proposed order. Each phase is separately reviewable and deployable; it is not permission to skip acceptance checks.

### Phase 0 — Audit and visual foundation
**Priority: P0**
- Capture current desktop, laptop, tablet and mobile views.
- Audit content routes, CSS specificity, theme interactions and cursor lifecycle.
- Set the V2 type, spacing, surface, colour and motion tokens.
- Create annotated page wireframes and a component state matrix.
- Confirm what is real versus sample data.
**Deliverable:** V2 blueprint, screenshot/visual baselines, component inventory and regression checklist.

### Phase 1 — Structural rebuild
**Priority: P0**
- Fix announcement strip at the source so it cannot return on route change.
- Make the menu route paper-first, without a separate large menu hero.
- Rebuild the homepage first screen and page rhythm.
- Give Offers, Story and Visit their separate layouts.
- Update mobile navigation and footer.
**Deliverable:** all public pages have the V2 composition with normal controls and no new complex motion requirement.

### Phase 2 — Menu and product experience
**Priority: P0**
- Implement category-grouped paper menu rows, price leaders and compact sheet masthead.
- Connect search/filter/count/availability to existing data.
- Refine product detail presentation and keyboard/focus handling.
- Finish A4/Letter print stylesheet.
**Deliverable:** customer-ready screen menu, print menu and empty states.

### Phase 3 — Kinetic Type Field
**Priority: P0**
- Implement text-splitting/lifecycle approach on a representative page.
- Tune headline wave, paragraph wave, menu rows, navigation and footer interactions.
- Implement READ/OPEN/VIEW/THEME/PRINT/TAP/DRAG cursor states.
- Add calm/off settings and route cleanup.
- Extend effect to other text categories without harming usability.
**Deliverable:** demonstrable, measured text interaction system on every public route and in admin chrome where appropriate.

### Phase 4 — Shared motion and transitions
**Priority: P1**
- Unify page-arrival, route transition, image reveal, theme spill and click ripple.
- Add effect priority/order so animations cannot fight.
- Add feature detection and fallback for view transitions.
- Cap particle/ripple nodes and suspend effects when offscreen/inactive.
**Deliverable:** consistent motion grammar, no duplicate event loops and clean route changes.

### Phase 5 — Theme Studio V2
**Priority: P1**
- Refine five palettes as a single brand family.
- Ensure every token/state has contrast variants.
- Add motion-intensity controls to the visitor Theme Studio.
- Keep per-visitor preference local and distinct from published global branding.
**Deliverable:** persistent, accessible theme choices with independent Day/Night and motion intensity.

### Phase 6 — MOON Control
**Priority: P1**
- Recompose sign-in; show honest configuration/setup/error states.
- Refine dashboard, mobile admin navigation, editor forms, media controls and preview.
- Add clear draft/published statuses and missing-data warnings.
- Preserve owner/staff checks and RLS boundaries.
**Deliverable:** safer content management and a clear owner onboarding process.

### Phase 7 — Real brand assets
**Priority: P1 (depends on owner content)**
- Gather signature drinks, pastries, interior, counter and brand images.
- Create consistent crops and compression.
- Replace placeholders only with approved assets.
- Add alt text and real menu/visit information.
**Deliverable:** imagery and copy that belong to the real MOON café.

### Phase 8 — Quality, performance and release
**Priority: P0 before final launch**
- Add source checks for announcement, menu structure, text controller, themes, cursor states and admin safeguards.
- Test desktop/mobile, direct routes, refresh, back/forward, search/filter, theme persistence, print preview and empty states.
- Profile cursor movement and scroll transitions in browser DevTools.
- Check touch, keyboard, reduced motion, slow network and low-power device behaviour.
- Confirm production deployment is READY.
- Complete manual browser visual QA; source checks alone are not visual QA.
**Deliverable:** V2 release checklist and verified production build.

### Phase 9 — Future product features (not in the initial visual release)
**Priority: P2**
- Owner theme preview/publish with rollback.
- Drag-to-reorder and CSV menu import/export.
- Draft previews, revision history and restore.
- Privacy-conscious aggregate metrics.
- Optional ordering/checkout as a separate, explicitly scoped project.

## 15. QA matrix and measurable acceptance criteria

### Visual
- No announcement strip appears on home/menu/offers/story/visit after refresh or client-side navigation.
- Menu page starts with the printed sheet; no oversized intro hero sits above it.
- Homepage has a distinctive first screen and clear primary action at wide and narrow sizes.
- Offer/story/visit pages have their own deliberate hierarchy.
- Five palettes and light/dark modes are coherent; theme switch does not cause large content layout jumps.

### Typography and interaction
- Pointer movement over a plain heading triggers the cursor wave.
- Pointer movement over a normal paragraph also produces a visible but restrained response.
- Menu name, price, category label, nav, CTA, footer and theme control respond with the right interaction state.
- Cursor stays smooth without stale highlighted text or duplicated motion after navigation.
- Motion intensity can be reduced or disabled.
- Mobile and reduced-motion paths remain functional with no hover requirement.

### Menu and navigation
- Search filters items without losing input focus.
- Categories update results and counts consistently.
- Empty and zero-item state is clean and truthful.
- Detail view works with pointer, keyboard and touch.
- Print preview shows only the menu sheet and readable output.

### Performance
- Target Core Web Vitals “good” field thresholds where real traffic measurements are available: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile.
- Local animation profiling should show smooth cursor feedback on a representative mid-range laptop; investigate sustained jank instead of promising a blanket FPS number.
- Pointer movement should not cause repeated layout thrashing, uncontrolled node creation or growing memory usage.
- Images do not force large layout shifts; fonts/assets are not duplicated unnecessarily.

### Accessibility
- Keyboard focus remains visible in every theme.
- Screen readers receive full words and sentences, not a stream of individual animated characters.
- Reduced-motion preference suppresses/replaces non-essential motion.
- Touch targets and spacing meet practical standards.
- Text contrast is checked in each theme, including small price/caption text.
- Print output works without CSS background printing.

### Security/operations
- Admin sign-in remains real Supabase authentication.
- Owner role is required for owner-only settings.
- Public registration remains disabled until deliberately configured otherwise.
- RLS, media upload restrictions and private admin state remain intact.
- No secret key or owner password appears in client code or repository.

## 16. Scope choices and constraints

### Included in V2
- Comprehensive visual redesign of all public pages.
- Paper menu screen and print layout.
- Reusable text-first interaction system across ordinary text and controls.
- Cursor states, text wave, image response, page transitions and palette transitions.
- Theme Studio polish.
- Admin sign-in and workspace visual refresh.
- Accessibility/performance/regression work.
- Expanded roadmap with boundaries and measurable acceptance criteria.

### Not assumed or promised
- No paid Framer components.
- No mandatory Three.js/WebGL, heavy preloader or scroll hijack.
- No fabricated café photography or verified menu prices.
- No online ordering/payment or automatic promo-code redemption.
- No owner credentials until the account is created in Supabase Auth.
- No global published brand palette until owner-only database-backed publishing exists.
- No claim of completed visual QA without inspecting the rendered site in a real browser.

## 17. Research links and design references

The research pass reviewed the following on 30 October 2026.

### Brand and café UX
- La Cabra — https://lacabra.com/
- Onyx Coffee Lab — https://onyxcoffeelab.com/
- NORI Coffee concept, North Studio — https://northstudio.london/work/nori-coffee
- Café Seventy Two case study, Theepa Studio — https://theepa.studio/projects/cafe-seventy-two-website/
- Nivo Digital café website roundup — https://nivo.co.uk/inspiration/best-cafe-websites/
- HubSpot coffee shop website roundup — https://blog.hubspot.com/website/coffee-shops-websites
- Elias Studio coffee shop reference roundup — https://www.elias.studio/en/blog/post/top-30-des-meilleurs-site-internet-de-coffee-shop

### Text, cursor and motion
- Awwwards Heco — https://www.awwwards.com/inspiration/heco
- Awwwards light-reveal cursor example — https://www.awwwards.com/inspiration/anti-light-reveal-cursor-effect
- Framer Wave Text FX — https://www.framer.com/marketplace/components/wave-text/
- Framer Wave Hover Text — https://www.framer.com/marketplace/components/wave-hover-text/
- Framer Variable Fonts — https://www.framer.com/marketplace/components/variable-fonts/
- Framer Scattered Grid Text — https://www.framer.com/marketplace/components/scattered-grid-text/
- GSAP SplitText — https://www.gsap.com/docs/v3/Plugins/SplitText/
- GSAP official repository/licensing — https://github.com/greensock/GSAP

### Performance and inclusive design
- MDN CSS performance — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS
- MDN requestAnimationFrame — https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN prefers-reduced-motion — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion
- MDN Canvas accessibility — https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
- W3C/WAI contrast minimum — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- W3C/WAI target size minimum — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
- web.dev Core Web Vitals thresholds — https://web.dev/articles/defining-core-web-vitals-thresholds

---

## Final recommendation

Build V2 in this order: **visual hierarchy → page composition → paper menu → Kinetic Type Field → route/theme motion → admin finish → performance and accessibility QA**.

The unusual element should not be that every component has a different animation. It should be that the entire site feels like one material—ink, paper, coffee and type responding to touch. That distinctive system, combined with a clear menu and genuine café content, is what will make MOON feel memorable and professional.


## 18. English / Arabic and beverage-motion implementation addendum

### Language system
- The language selector is visible in the public header and sign-in/admin shell.
- The preference persists in local storage; switching sets the HTML language and direction attributes and keeps English as the default for a first-time visitor.
- RTL rules cover the navigation/header, hero, paper menu, product rows and price columns, offers, footer, Theme Studio, dialogs, tables, editor forms, and login layout.
- The built-in Arabic phrase dictionary localises known interface/sample copy; custom owner copy uses optional Arabic fields in the content settings.
- Menu item/category, offer, and promo-code Arabic fields live in the database so the customer sees owner-reviewed translations rather than machine-guessed product names.
- Arabic uses system/local-first font stacks so the language change does not wait for a third-party font download.

### Beverage transition
- Day/night and colour-palette changes use the MOON spill surface with a fixed set of droplets travelling from the toggle origin across the viewport and fading.
- Language changes use the same drink visual motif in a shorter reveal, then update language/direction behind the splash.
- The transition controller prevents language, palette and lighting transitions from stacking.
- Droplet count is capped (30 for theme/palette, 26 desktop / 12 touch-first for language); each element is removed at the end.
- Scatter uses transform animation with finite DOM elements and no canvas/WebGL or paid animation dependency.
- Reduced-motion preference falls back to immediate changes. If the preference changes during a transition, active overlays are removed and state locks are reset.

### Arabic-specific release checks
- [ ] Test the selector after reload, direct route entry, back/forward, and from both public and admin screens.
- [ ] Test RTL on wide desktop, laptop, tablet and narrow mobile; pay special attention to product price alignment and English SKU/currency fragments.
- [ ] Populate actual Arabic menu/category/offer copy, check mixed-script line breaks and review print preview.
- [ ] Test rapid language/theme/palette toggles and toggling the operating-system reduced-motion preference while a transition is running.
- [ ] Run project regression checks and confirm the production deploy is READY.


### Tour copy
- First-visit tour steps support optional Arabic titles and descriptions through MOON Control. The renderer selects the saved Arabic version when Arabic is active, with English fallback for empty Arabic fields.
- The associated schema migration is supabase/migrations/20261030030000_add_arabic_tour_step_content.sql.


## 19. Operations, live collaboration and stability pass

### Loading and copy interactions
- The logo/progress boot state is replaced by an interactive cup with looping steam, a gentle floating motion and a tap-to-stir liquid swirl.
- The same cup is used while the admin session is verified.
- Text elements receive a subtle pointer-positioned glow/underline. It works without inserting word spans, so text remains selectable, accessible and compatible with English/Arabic DOM translation.
- Mobile touch does not get a fake desktop hover effect; all new motion follows reduced-motion preferences.

### Staff roles and authorization
- Role hierarchy: Owner, Manager, Worker.
- Owner: all permissions, may invite Manager/Worker, promote/demote managers/workers, and remove non-owner accounts.
- Manager: café content, promotions and team management for Workers; cannot assign ranks or remove/promote managers.
- Worker: published menu visibility and item availability only.
- Database RLS helpers enforce content writes for Owner/Manager. Role changes and invitations use a server-side Supabase Edge Function with JWT verification; no service key is exposed to the public app.
- Email invitations call Supabase Auth Admin inviteUserByEmail; the edge function checks the caller profile/rank, prevents managers inviting/promoting managers, creates the role profile, and records staff actions.
- Staff removal revokes the Auth identity and profile; staff-access version events prompt open sessions to revalidate and sign out if the profile has been removed.
- The team directory shows rank and last active time. The invite record is visible with an "invited / waiting for first sign-in" state until the member logs in.

### Live update architecture
- Public content updates increment a public-safe singleton version row via database triggers. The row contains only a version and timestamp, not user/menu content.
- Realtime sends this signal when menu items/categories/variants/offers/codes/settings/tour content are inserted, changed, unpublished or deleted.
- A separate authenticated-only access version row is bumped on staff create/remove/rank/email/name changes; its read policy requires a MOON role.
- Staff-only subscriptions include drafts, profiles and audit updates; anonymous subscriptions never subscribe to those private tables.
- Updates are debounced and only trigger the relevant reload. Dirty/in-flight forms are not replaced; the user can apply a queued change after saving or closing the edit.
- Requests are guarded against stale completion and overlapping admin fetches.

### Invite configuration and release gates
- Configure Supabase Auth email SMTP and allow the /moon-control invite redirect URL.
- Set Edge Function secret MOON_INVITE_REDIRECT_URL to the deployed /moon-control URL.
- Verify email delivery, open the invitation link, set a password, and sign into MOON Control using the invited account.
- Test worker availability updates on two browsers/devices, unpublishing/deleting a product, manager invite/remove, owner promotion/demotion, and staff removal while the affected user is online.
- Confirm no unsaved admin form is lost during a concurrent menu/settings update.


## 19. Stability, staff controls and interactive loading — October 31, 2026

### Loading experience
- The static first-paint loader and the admin loading states use the same interactive MOON cup.
- Visitors can stir the cup; the surface ripple, swirl and steam react while loading continues.
- Saved Arabic language is applied to the first-paint loader, accessibility labels and the stirring response.

### Admin reliability
- Menu item and size variants are saved as one database transaction through public.moon_save_menu_item. Failure rolls back the whole write rather than leaving a partially updated item.
- Generic submit handlers no longer mark unrelated forms as permanently saving; each app-owned submission has explicit success/failure state cleanup.
- Realtime admin refreshes preserve scroll position and refocus the active control where possible.
- Availability controls optimistically update with a rollback on server error.
- Public menu/content changes propagate through the existing site_live_version channel; staff role and active-state changes propagate through the private staff_access_version channel.

### Team hierarchy
- Owner: full administrative control, manager/worker invitations and rank changes.
- Manager: menu, offers and public content operations; can invite and pause/restore workers, but cannot create managers or change the owner.
- Worker: limited to published menu-item availability.
- Staff invitations go through Supabase Auth email invitation in the trusted Edge Function; the server validates the signed-in actor and rank before using the Auth Admin API.
- Pausing a member is reversible. It updates profiles.is_active, invalidates their protected RLS role, broadcasts the change, and signs out their active session. It does not destroy their Auth user.
- The staff access trigger ignores last-seen updates but broadcasts rank, identity and is_active changes.

### Performance and safety
- Text hover and magnetic/tilt cursor calculations are coalesced to one animation frame.
- Already-processed interactive text nodes are skipped during subsequent DOM enhancement passes.
- Coffee-cup and text effects are restrained and reduced-motion aware; touch-first devices do not receive the desktop cursor.
- SECURITY INVOKER atomic save function is executable by authenticated users only. The public role cannot invoke it; existing table RLS continues to control the underlying operations.
- Regression coverage now checks team hierarchy, reversible access, atomic menu writes, the staff status trigger, the interactive cup and animation-frame interaction throttling.
- No worker invitation was sent during this code pass; invite each team member from MOON Control using their email address.
