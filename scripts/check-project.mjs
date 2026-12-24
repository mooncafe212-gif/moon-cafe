import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const requiredFiles = [
  'index.html', 'app.js', 'premium.js', 'config.js', 'styles.css', 'favicon.svg',
  'robots.txt', 'vercel.json', 'PHOTO_CREDITS.md', 'supabase/migrations/001_initial_schema.sql',
  'supabase/migrations/20261029211610_harden_rls_helpers.sql',
  'supabase/migrations/20261029212308_admin_management_media_promo_codes.sql',
  'REDESIGN_PLAN.md', 'MOON_V2_PLAN.md',
  'supabase/migrations/20261030020000_add_arabic_content_fields.sql',
  'supabase/migrations/20261030030000_add_arabic_tour_step_content.sql',
  'supabase/migrations/20261030040000_add_missing_foreign_key_indexes.sql',
  'supabase/migrations/20261030050000_worker_manager_owner_roles_and_realtime.sql',
  'supabase/functions/manage-staff/index.ts',
  'supabase/functions/import-menu-package/index.ts',
  'supabase/migrations/20261030060000_add_public_live_content_version_signal.sql',
  'supabase/migrations/20261030070000_add_private_staff_access_change_signal.sql',
  'supabase/migrations/20261030210847_stabilize_staff_access_and_atomic_menu_saves.sql',
  'supabase/migrations/20261030211000_broadcast_staff_active_status_changes.sql',
  'supabase/migrations/20261031170000_reviews_analytics_and_sales_count.sql',
  'supabase/migrations/20261031172000_refine_feedback_policies_and_tour_targets.sql',
  'supabase/migrations/20261031173000_refresh_moon_hero_headline.sql',
  'supabase/migrations/20261031192000_mark_source_menu_for_guarded_publish.sql',
  'supabase/migrations/20261101180800_custom_staff_ranks_and_permissions.sql',
  'supabase/migrations/20261101180900_enforce_custom_staff_permissions.sql',
  'manifest.webmanifest', 'sw.js', 'icon-192.svg', 'icon-512.svg',
  'supabase/migrations/20261224222510_create_bilingual_events_and_staff_permission.sql',
  'supabase/migrations/20261224222511_populate_bilingual_menu_descriptions.sql',
  '.github/workflows/supabase-keepalive.yml'
];
for (const file of requiredFiles) {
  await access(new URL(`../${file}`, import.meta.url));
}

const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const premium = await readFile(new URL('../premium.js', import.meta.url), 'utf8');
const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const eventSql = await readFile(new URL('../supabase/migrations/20261224222510_create_bilingual_events_and_staff_permission.sql', import.meta.url), 'utf8');
const descriptionsSql = await readFile(new URL('../supabase/migrations/20261224222511_populate_bilingual_menu_descriptions.sql', import.meta.url), 'utf8');
const keepAlive = await readFile(new URL('../.github/workflows/supabase-keepalive.yml', import.meta.url), 'utf8');
const config = await readFile(new URL('../config.js', import.meta.url), 'utf8');
const photoCredits = await readFile(new URL('../PHOTO_CREDITS.md', import.meta.url), 'utf8');
const sql = await readFile(new URL('../supabase/migrations/001_initial_schema.sql', import.meta.url), 'utf8');
const adminSql = await readFile(new URL('../supabase/migrations/20261029212308_admin_management_media_promo_codes.sql', import.meta.url), 'utf8');
const arabicSql = await readFile(new URL('../supabase/migrations/20261030020000_add_arabic_content_fields.sql', import.meta.url), 'utf8');
const tourArabicSql = await readFile(new URL('../supabase/migrations/20261030030000_add_arabic_tour_step_content.sql', import.meta.url), 'utf8');
const indexSql = await readFile(new URL('../supabase/migrations/20261030040000_add_missing_foreign_key_indexes.sql', import.meta.url), 'utf8');
const staffSql = await readFile(new URL('../supabase/migrations/20261030050000_worker_manager_owner_roles_and_realtime.sql', import.meta.url), 'utf8');
const staffFunction = await readFile(new URL('../supabase/functions/manage-staff/index.ts', import.meta.url), 'utf8');
const packageImportFunction = await readFile(new URL('../supabase/functions/import-menu-package/index.ts', import.meta.url), 'utf8');
const liveSignalSql = await readFile(new URL('../supabase/migrations/20261030060000_add_public_live_content_version_signal.sql', import.meta.url), 'utf8');
const staffSignalSql = await readFile(new URL('../supabase/migrations/20261030070000_add_private_staff_access_change_signal.sql', import.meta.url), 'utf8');
const staffStabilitySql = await readFile(new URL('../supabase/migrations/20261030210847_stabilize_staff_access_and_atomic_menu_saves.sql', import.meta.url), 'utf8');
const staffActiveSignalSql = await readFile(new URL('../supabase/migrations/20261030211000_broadcast_staff_active_status_changes.sql', import.meta.url), 'utf8');
const customRanksSql = await readFile(new URL('../supabase/migrations/20261101180800_custom_staff_ranks_and_permissions.sql', import.meta.url), 'utf8');
const customPermissionSql = await readFile(new URL('../supabase/migrations/20261101180900_enforce_custom_staff_permissions.sql', import.meta.url), 'utf8');
const reviewsSql = await readFile(new URL('../supabase/migrations/20261031170000_reviews_analytics_and_sales_count.sql', import.meta.url), 'utf8');
const reviewsPolicySql = await readFile(new URL('../supabase/migrations/20261031172000_refine_feedback_policies_and_tour_targets.sql', import.meta.url), 'utf8');
const headlineSql = await readFile(new URL('../supabase/migrations/20261031173000_refresh_moon_hero_headline.sql', import.meta.url), 'utf8');
const sourceMenuSql = await readFile(new URL('../supabase/migrations/20261031192000_mark_source_menu_for_guarded_publish.sql', import.meta.url), 'utf8');
const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const gitignore = await readFile(new URL('../.gitignore', import.meta.url), 'utf8');

assert.match(app, /moon-control/, 'The private admin route must exist.');
assert.match(html, /premium\.js/, 'Premium interaction module must be loaded.');
assert.match(premium, /moon-coffee-spill/, 'Coffee-spill theme transition must be included.');
assert.match(premium, /moon-command-overlay/, 'Keyboard command palette must be included.');
assert.match(premium, /aria-modal="true"/, 'Theme and command dialogs must be announced as modal dialogs.');
assert.match(premium, /event\.key === "Tab" && \(paletteStudioOpen \|\| commandOpen\)/, 'Keyboard focus must remain inside open premium dialogs.');
assert.match(premium, /aria-controls", "moon-palette-dialog"/, 'The theme trigger must identify its controlled dialog.');
assert.match(premium, /scheduleSyncEnhancements/, 'Dynamic enhancement syncing must be coalesced to one animation frame.');
assert.match(premium, /moon-cursor-orbit/, 'Custom cursor interaction must be included.');
assert.match(premium, /animateCursorRing/, 'The cursor halo must trail smoothly rather than teleport.');
assert.match(premium, /moon-cursor-ripple/, 'Desktop pointer clicks must receive a restrained ripple.');
assert.doesNotMatch(styles, /\.moon-tilt\{[^}]*will-change:transform/, 'Inactive product cards must not reserve GPU layers.');
assert.match(styles, /\.moon-tilt-active\{will-change:transform/, 'GPU compositing should be enabled only for the active tilt target.');
assert.match(premium, /themeTransitioning/, 'Rapid theme toggles must not stack competing transitions.');
assert.match(premium, /moon-spill-ripple/, 'Theme changes must include a liquid ripple.');
assert.match(app, /function announcementBar\(\) \{\s*\/\/ The global announcement strip is intentionally retired; never reinsert it on route changes\.\s*return '';/, 'The recurring announcement must stay removed after route changes.');
assert.match(app, /function menuPage\(\)[\s\S]*?<main class="moon-menu-page"><section class="section menu-section">/, 'The menu must start directly with its paper sheet, without a hero.');
assert.match(premium, /dataset\.label = "READ"/, 'The cursor must respond to plain readable text.');
assert.match(premium, /moon-text-hot/, 'Text hover interactions must be applied and cleaned up.');
assert.match(premium, /PALETTES =/, 'Theme Studio must define multiple named palettes.');
assert.match(premium, /function createPaletteStudio\(/, 'Theme Studio interface must exist.');
assert.match(premium, /function paletteTransition\(/, 'Palette changes must use the liquid transition.');
assert.match(premium, /PALETTE_KEY/, 'Palette choice must persist independently from day/night mode.');
assert.match(premium, /prefers-reduced-motion/, 'Premium motion must respect reduced-motion preferences.');
assert.match(app, /const AR_UI =/, 'Arabic translation dictionary must be defined.');
assert.match(app, /data-moon-language-toggle/, 'The public and admin UI must expose a language switch.');
assert.match(app, /document\.documentElement\.dir = lang === 'ar' \? 'rtl' : 'ltr'/, 'Language switching must set document direction.');
assert.match(app, /localStorage\.setItem\('moon-language'/, 'Language preference must persist on this device.');
assert.match(app, /localizedContent\(item,'name','name_ar'\)/, 'Menu items must use real Arabic content when provided.');
assert.match(app, /name_ar:fieldVal\(form,'name_ar'\)/, 'The item editor must save Arabic product names.');
assert.match(app, /description_ar:fieldVal\(form,'description_ar'\)/, 'The item editor must save Arabic descriptions.');
assert.match(app, /title_ar:fieldVal\(form,'title_ar'\)/, 'Offer/code editors must save Arabic titles.');
assert.match(app, /terms_ar:fieldVal\(form,["']terms_ar["']\)/, 'Offer/code editors must save Arabic terms.');
assert.match(arabicSql, /alter table public\.menu_items[\s\S]*add column if not exists name_ar text/i, 'Arabic product columns must be included in the migration.');
assert.match(arabicSql, /alter table public\.menu_categories[\s\S]*add column if not exists name_ar text/i, 'Arabic category columns must be included in the migration.');
assert.match(arabicSql, /alter table public\.offers[\s\S]*add column if not exists title_ar text/i, 'Arabic offer columns must be included in the migration.');
assert.match(arabicSql, /alter table public\.promo_codes[\s\S]*add column if not exists title_ar text/i, 'Arabic promo-code columns must be included in the migration.');
assert.match(tourArabicSql, /alter table public\.tour_steps[\s\S]*add column if not exists title_ar text/i, 'Tour steps must support Arabic titles.');
assert.match(tourArabicSql, /add column if not exists body_ar text/i, 'Tour steps must support Arabic body copy.');
assert.match(indexSql, /create index if not exists idx_audit_logs_actor_id/i, 'Audit-log foreign-key lookup must be indexed.');
assert.match(indexSql, /create index if not exists idx_menu_variants_menu_item_id/i, 'Menu-variant lookup must be indexed.');
assert.match(indexSql, /create index if not exists idx_site_settings_drafts_updated_by/i, 'Draft editor lookup must be indexed.');
assert.match(app, /localizedContent\(step,'title','title_ar'\)/, 'Intro tour must render Arabic step titles.');
assert.match(app, /const body_ar=fieldVal\(form,'body_ar'\)/, 'Intro tour editor must save Arabic step copy.');
assert.match(premium, /function addDrinkScatter\(/, 'Theme and language transitions must use the bounded scatter effect.');
assert.match(premium, /function drinkLanguageTransition\(/, 'Language switching must use a drink-inspired transition.');
assert.match(premium, /languageTransitioning/, 'Theme, palette and language transitions must not overlap.');
assert.match(premium, /reducedMotionQuery\.addEventListener/, 'Motion preference changes must be respected at runtime.');
assert.match(styles, /html\[dir="rtl"\]/, 'RTL layout rules must exist.');
assert.match(styles, /@keyframes moon-drink-scatter/, 'Drink droplets must have a dedicated scatter animation.');
assert.match(html, /moon-loader-stage/, 'The first paint must show the centered illustrated drinks loader.');
assert.match(app, /function cupLoadingScreen\(/, 'Admin loading states must use the coffee cup loader.');
assert.match(app, /const SECTION_PERMISSIONS=Object\.freeze\(/, 'MOON navigation must be permission-driven rather than hard-coded to three roles.');
assert.match(app, /async function loadStaffRoles\(/, 'MOON Control must load custom staff ranks and their permission bundles.');
assert.match(app, /function sectionsForRole\(/, 'Admin navigation must be scoped to each worker rank.');
assert.match(app, /function subscribeToLiveUpdates\(/, 'The site must subscribe to live database updates.');
assert.match(app, /postgres_changes/, 'Admin and public screens must receive database change events.');
assert.match(app, /moon-live-public-sync/, 'Public visitors must use the public-only realtime channel.');
assert.match(app, /moon-live-staff-sync/, 'Signed-in staff must use the authenticated realtime channel.');
assert.match(app, /function isDirtyAdminForm\(/, 'Live refresh must detect and preserve unsaved admin edits.');
assert.match(app, /function inviteStaff\(/, 'MOON Control must support email-based invitations.');
assert.match(app, /functions\.invoke\('manage-staff'/, 'Privileged staff operations must go through the server function.');
assert.match(app, /function setItemAvailability\(/, 'Workers must have a controlled availability action.');
assert.match(app, /data-action="staff-role"/, 'Owner role controls must be present in the team manager.');
assert.match(app, /async function setStaffActive\(/, 'Staff access must be reversibly paused and restored rather than deleting accounts.');
assert.match(premium, /function setupInteractiveCopy\(/, 'Text elements must receive pointer-aware interaction enhancements.');
assert.doesNotMatch(html, /data-brew-cup/, 'The first-paint coffee cup must not require interaction.');
assert.match(premium, /moon-interactive-copy/, 'Headings and sentences must receive interactive copy behavior.');
assert.match(styles, /@keyframes moon-loader-progress/, 'The compact coffee-cup loader must include a lightweight progress cue.');
assert.match(styles, /\.moon-live-status/, 'The admin must show its live connection status.');
assert.match(styles, /\.moon-rank-pill/, 'Team ranks must be visually distinct.');
assert.match(styles, /@media\(prefers-reduced-motion:reduce\)/, 'Cup and copy effects must respect reduced-motion users.');
assert.match(staffSql, /role in \('owner','manager','worker'\)/i, 'Database must enforce exactly the three staff ranks.');
assert.match(staffSql, /private\.moon_can_edit\(\)/, 'Content-write RLS helpers must be updated for managers.');
assert.match(staffSql, /alter publication supabase_realtime add table/i, 'Realtime tables must be added to the publication.');
assert.match(staffFunction, /auth\.admin\.inviteUserByEmail/, 'Email invitations must use the Supabase Auth Admin API.');
assert.match(staffFunction, /MOON_INVITE_REDIRECT_URL/, 'Invite emails may direct the invited worker to MOON Control.');
assert.match(staffFunction, /Number\(rank\.rank\) >= actor\.rank/, 'Invitations and rank actions must obey the custom staff hierarchy.');
assert.match(staffFunction, /if \(!isOwner\) return fail\("Only the owner can assign team ranks\."/, 'Only the owner can assign staff ranks.');
assert.match(staffFunction, /action === "set_availability"/, 'The staff endpoint must expose the limited availability action.');

assert.match(staffFunction, /action === "set_active"/, 'Staff access must be pausable and restorable.');
assert.match(staffFunction, /actorProfile\.is_active === false/, 'Paused staff must not call privileged staff actions.');
assert.doesNotMatch(staffFunction, /auth\.admin\.deleteUser\(targetId\)/, 'Staff removal must be reversible rather than deleting Auth accounts.');
assert.match(app, /async function setStaffActive\(/, 'Admin panel must expose pause and restore controls.');
assert.match(app, /data-action="toggle-staff-active"/, 'Team rows must offer pause/restore actions.');
assert.match(app, /profile\.is_active===false/, 'Existing paused sessions must be signed out after a live access change.');
assert.match(app, /client\.rpc\('moon_save_menu_item'/, 'Menu items and variants must save atomically.');
assert.match(app, /function renderPreservingViewport\(/, 'Live refreshes should preserve admin scroll position.');
assert.match(app, /if\(!\(form instanceof HTMLFormElement\)\)return;/, 'Only app-owned forms should receive saving state.');
assert.match(staffStabilitySql, /add column if not exists is_active boolean not null default true/i, 'Staff access status must be stored in profiles.');
assert.match(staffStabilitySql, /create or replace function public\.moon_save_menu_item[\s\S]*security invoker/i, 'Atomic menu saves must remain protected by invoker permissions.');
assert.match(staffStabilitySql, /revoke all on function public\.moon_save_menu_item[\s\S]*from public, anon/i, 'Atomic menu save must not be callable by anonymous users.');
assert.match(staffActiveSignalSql, /update of role, email, display_name, is_active[\s\S]*on public\.profiles/i, 'Pause and restore must notify existing sessions.');
assert.match(premium, /let copyPointerFrame = null/, 'Sentence hover motion must be throttled to animation frames.');
assert.match(premium, /pendingSelectors/, 'Interactive text decoration must skip already-processed nodes.');
assert.doesNotMatch(premium, /data-brew-cup/, 'The premium layer must not require a tap-to-stir loader.');
assert.match(styles, /@keyframes moon-drink-reveal/, 'The drinks sequence must animate while the site initializes.');
assert.match(app, /if\(state\.language==='ar'\)applyLanguageToDOM\(document\.body\)/, 'The first-paint loader must apply a saved Arabic preference immediately.');
assert.match(app, /function renderPreservingViewport\(/, 'Background refreshes must preserve the current screen position.');
assert.match(app, /staff-role-create-form/, 'The owner must be able to create new staff ranks.');
assert.match(app, /staff-role-edit-form/, 'Custom staff ranks must expose editable permission bundles.');
assert.match(staffFunction, /Number\(rank\.rank\) >= actor\.rank/, 'Staff access changes must obey the custom rank hierarchy.');
assert.match(premium, /let cursorInteractionFrame = null/, 'Magnetic and tilt pointer calculations must be coalesced to an animation frame.');
assert.match(premium, /function processCursorPointerMove\(event\)/, 'The coalesced cursor frame must process current pointer state.');

assert.match(liveSignalSql, /create table if not exists public\.site_live_version/i, 'Public content changes need a safe version signal.');
assert.match(liveSignalSql, /private\.bump_site_live_version/, 'Public content tables must bump the version signal through triggers.');
assert.match(liveSignalSql, /public\.site_live_version[\s\S]*to anon, authenticated/i, 'Only the public version signal may be read by visitors.');
assert.match(staffSignalSql, /create table if not exists public\.staff_access_version/i, 'Staff permissions need a separate private version signal.');
assert.match(staffSignalSql, /private\.current_moon_role\(\) is not null/i, 'Only MOON staff may read access-version signals.');
assert.match(staffSignalSql, /update of role, email, display_name on public\.profiles/i, 'Last-seen touches must not generate access-change broadcasts.');
assert.match(app, /table:'site_live_version'/, 'Public live refresh must listen for content version events.');
assert.match(app, /table:'staff_access_version'/, 'Staff sessions must revalidate when roles or memberships change.');
assert.match(app, /form\[data-moon-saving="true"\]/, 'Live updates must not replace in-flight saves.');
assert.match(app, /Your access is defined by the permissions assigned to the/, 'Restricted ranks must receive their own permission-scoped dashboard.');
assert.match(premium, /function setupInteractiveCopy\(/, 'Sentence-level pointer interactions must be installed.');
assert.match(styles, /\.moon-loader-frame/, 'The loading state must use simple 2D drink illustrations.');
assert.doesNotMatch(staffFunction, /return response\(\{[^}]*serviceKey/, 'Server credentials must never be returned to callers.');

assert.match(styles, /body\.moon-dark/, 'Dark theme styles must exist.');
assert.match(styles, /moon-admin-quick-actions/, 'Admin quick actions must be styled.');
assert.match(styles, /@media \(min-width:1100px\)/, 'The desktop homepage must use the asymmetric editorial layout.');
assert.match(styles, /\.page-hero>h1/, 'Interior pages must use split editorial introductions.');
assert.match(styles, /\.offer-grid \.offer-card:first-child/, 'The first offer must have a featured editorial layout.');
assert.match(styles, /\.moon-cursor-orbit\[data-kind="view"\]/, 'Cursor labels must react to product and offer hover.');
assert.match(app, /moon-menu-paper/, 'The public menu must render as a printed-paper layout.');
assert.match(app, /moon-home-page/, 'The homepage must have its own layout scope.');
assert.match(app, /moon-offers-page/, 'The offers page must have its own layout scope.');
assert.match(app, /function aboutPage\(/, 'The mobile and desktop navigation must resolve to a real About page.');
const mobileNavSource = app.slice(app.indexOf('function mobileBottomNavigation(){'), app.indexOf('function publicVisitDetail('));
const mobileNavDestinations = ["href:'/reviews'", "href:'/events'", "href:'/'", "href:'/menu'", "href:'/about'"];
assert.ok(mobileNavSource && mobileNavDestinations.every(destination=>mobileNavSource.includes(destination)) && mobileNavDestinations.every((destination,index)=>index===0 || mobileNavSource.indexOf(mobileNavDestinations[index-1])<mobileNavSource.indexOf(destination)), 'The floating dock must include Rate Us, Events, Home, Menu and Info in order.');
assert.match(mobileNavSource, /moonIcon\(link\.icon\)/, 'Mobile navigation must use icon-only controls.');
assert.match(app, /Rate your MOON moment/, 'Rate Us must be available from inside the Menu.');
assert.match(app, /case '\/about': return aboutPage\(\)/, 'The About shortcut must resolve to the About page.');
assert.match(app, /moon-visit-page/, 'The visit page must have its own layout scope.');
assert.match(app, /data-moon-print-menu/, 'The paper menu must include a print action.');
assert.match(styles, /\.moon-menu-paper-footer/, 'The printed menu must have a branded footer.');
assert.match(styles, /\.moon-visit-page \.page-split/, 'The visit page must use its dedicated practical layout.');
assert.match(styles, /\.moon-offers-page \.offer-card:not\(:first-child\)/, 'Secondary offers must use a separate responsive card layout.');
assert.match(styles, /@media print/, 'A print-specific menu stylesheet must be provided.');
assert.match(styles, /body\[data-moon-palette="espresso"\]/, 'Espresso palette must be available.');
assert.match(styles, /body\[data-moon-palette="matcha"\]/, 'Matcha palette must be available.');
assert.match(styles, /body\[data-moon-palette="rosewood"\]/, 'Rosewood palette must be available.');
assert.match(styles, /body\[data-moon-palette="blue-hour"\]/, 'Blue Hour palette must be available.');
assert.match(styles, /\.moon-menu-paper \.product-top:after/, 'Printed menu rows must have dotted price leaders.');
assert.match(styles, /\.product-grid \.product-card/, 'Shared product cards must be reset and styled consistently on every page.');
assert.match(styles, /\.product-grid \.product-description/, 'Shared product descriptions must remain visible after the menu markup update.');
assert.match(styles, /\.moon-home-page \.hero-copy h1/, 'The homepage must use the new visual hierarchy.');
assert.match(styles, /\.login-form-card \.field input:focus/, 'Admin sign-in fields must have clear focus styling.');
assert.match(app, /No default username or password exists/, 'Admin sign-in must explain there are no default credentials.');
assert.doesNotMatch(app, /SITE-WIDE ANNOUNCEMENT/, 'The announcement setting must be removed from admin branding.');
const redesignPlan = await readFile(new URL('../REDESIGN_PLAN.md', import.meta.url), 'utf8');
assert.match(redesignPlan, /Release gates/, 'Redesign plan must include explicit release gates.');
assert.match(app, /ensureAdminSession/, 'Admin sessions must be checked.');
assert.match(app, /function settingsFields\(settings, group\)/, 'Shared public-page content and global branding must be editable.');
assert.match(app, /function uploadImageForField\(input,file\)/, 'Admin image upload must be available.');
assert.match(app, /function adminPromoCodes\(\)/, 'Promotional codes must have an admin manager.');
assert.match(app, /function saveCategory\(form\)/, 'Menu categories must be editable.');
assert.match(app, /function mobileBottomNavigation\(/, 'All public pages must use the persistent five-item floating navigation.');
assert.match(app, /case '\/offers': return menuPage\(\)/, 'Offers must be merged into the public Menu route.');
assert.match(app, /function menuQuickGrid\(/, 'Phones must have a fast product-grid menu view.');
assert.match(app, /data-action="menu-view"/, 'The printed menu book must remain available as a selectable view.');
assert.match(app, /data-moon-site-header/, 'The public header must be scroll-aware.');
assert.match(app, /function normalizeMenuSearch\(/, 'Menu search must normalize English and Arabic text.');
assert.match(app, /item\.name_ar,item\.description,item\.description_ar/, 'Menu search must include translated item content.');
assert.match(app, /function updateMenuResults\(/, 'Menu filtering must update results without rebuilding the entire page.');
assert.doesNotMatch(app, /onerror\\s*=/i, 'Product image fallbacks must not use CSP-blocked inline event handlers.');
assert.match(app, /const MOON_PRODUCT_PHOTO_IDS = \{/, 'The menu must have a product-slug photo catalogue.');
assert.match(app, /function productPhotoSource\(item\)/, 'Every menu product must resolve by its exact catalogue slug.');
const moonPhotoMapSource = app.match(/const MOON_PRODUCT_PHOTO_IDS = (\{[\s\S]*?\n\});/);
assert.ok(moonPhotoMapSource, 'The complete product photo map must be parseable JSON data.');
const moonPhotoMap = JSON.parse(moonPhotoMapSource[1]);
assert.equal(Object.keys(moonPhotoMap).length, 114, 'All 114 published products must have an explicit photo assignment.');
assert.equal(new Set(Object.values(moonPhotoMap)).size, 114, 'Every published product must use a unique photo ID.');
assert.match(app, /srcset=/, 'Product photography must use responsive image sources.');
assert.match(app, /loading="lazy" decoding="async" fetchpriority="low"/, 'Product photos must load lazily and not block first paint.');
assert.match(app, /function productVisual\(item,alt[\s\S]*moon-product-photo/, 'Menu cards and product details must share accessible real product photography.');
assert.doesNotMatch(app, /legacyPackageImage/, 'Public product surfaces must not fall back to blurry or price-stamped source photos.');
assert.match(app, /function uploadImageForField\(input,file\)/, 'Admin image uploads must remain available for administrators.');
assert.doesNotMatch(app, /class="product-modal-category"/, 'Product detail artwork must not have category or price overlays baked over it.');
assert.match(app, /Object\.entries\(icons\)[\s\S]*moon-loader-frame/, 'The authenticated admin loader must render its full rotating drink sequence.');
assert.match(styles, /\.moon-cup-loader:before,.moon-cup-loader:after\{[\s\S]*?content:none!important;display:none!important/, 'Both oversized loader pseudo-element circles must be removed.');
assert.match(styles, /MOON final product art treatment/, 'Product images must share the final neutral art treatment.');

assert.match(app, /document\.addEventListener\('error'/, 'Image fallback handling must use delegated event listeners.');
assert.match(app, /if\(!available\.length\)return ''/, 'Empty category filters must stay hidden when no menu items are published.');
assert.match(app, /aria-pressed=/, 'Category filters must expose their active state to assistive technology.');
assert.match(app, /function closeActiveModal\(/, 'Product dialogs must return keyboard focus when closed.');
assert.match(app, /event\.key==='Escape'/, 'Product dialogs must close on Escape.');
assert.match(app, /options\.instant\|\|reduceMotion\?'auto':'smooth'/, 'Route scrolling must respect reduced-motion preferences.');
assert.match(app, /moon-route-arrive/, 'In-site navigation must provide a restrained route transition.');
assert.match(styles, /@keyframes moon-route-arrival/, 'Route transitions must be styled without adding a motion dependency.');
assert.match(app, /function menuBookPages\(/, 'The customer menu must be generated from the saved categories and products as book pages.');
assert.match(app, /function menuBookMarkup\(/, 'The menu book must render page spreads and navigation controls.');
assert.match(app, /function turnMenuBook\(/, 'The menu book must provide animated page turning.');
assert.match(app, /data-action="book-jump-category"/, 'The book contents must jump directly to category chapters.');
assert.match(app, /menuPageTitleAr/, 'The public menu book title and introduction must support Arabic admin content.');
assert.match(styles, /\.moon-book-flip-sheet\.turn-next\.is-turning/, 'Book page turns must use a 3D transform animation.');
assert.match(styles, /\.moon-book-print-layout/, 'The book must expose all generated pages to print layout.');
assert.match(html, /Noto\+Sans\+Arabic/, 'A dedicated Arabic UI font must be loaded for the bilingual experience.');
assert.match(html, /Noto\+Naskh\+Arabic/, 'A dedicated Arabic display font must be loaded for editorial menu headings.');
assert.match(app, /function menuBulkImportPanel\(/, 'MOON Control must provide a bulk menu import panel.');
assert.match(app, /function parseMenuImportCsv\(/, 'Bulk menu import must parse quoted CSV safely.');
assert.match(app, /function previewMenuImport\(/, 'Bulk menu import must validate and preview before writing.');
assert.match(app, /data-menu-import-images/, 'Bulk import must accept matching product image files.');
assert.match(app, /client\.storage\.from\(MOON_MEDIA_BUCKET\)\.upload\(/, 'Bulk product images must upload to the staff-managed media bucket.');
assert.match(app, /is_published:publishNow&&row\.published/, 'Bulk imported products must remain unpublished unless explicitly approved.');
assert.match(app, /function downloadMenuImportTemplate\(/, 'Bulk import must provide a CSV template.');
assert.match(app, /data-menu-package-zip/, 'MOON Control must accept the complete ZIP package in one upload.');
assert.match(app, /client\.functions\.invoke\('import-menu-package'/, 'The ZIP package must be processed by the protected server function.');
assert.match(app, /function importMenuPackageZip\(/, 'The admin must have a single-step ZIP import action.');
assert.match(packageImportFunction, /auth\.getUser\(/, 'The ZIP import endpoint must verify the signed-in user session.');
assert.match(packageImportFunction, /\["owner", "manager"\]/, 'Only MOON owners and managers may run package imports.');
assert.match(packageImportFunction, /new ZipReader\(new BlobReader\(archive\)\)/, 'The server must safely inspect the uploaded ZIP archive.');
assert.match(packageImportFunction, /moon-menu-import\.csv/, 'The package importer must read the included source CSV.');
assert.match(packageImportFunction, /menu_items"[\s\S]*?\.select\("id,slug,image_url"\)/, 'The package importer must match existing menu records.');
assert.match(packageImportFunction, /upsert: true/, 'Package photo uploads must be safe to retry without duplicate objects.');
assert.match(packageImportFunction, /published: false/, 'The ZIP import must never publish draft products.');
assert.match(packageImportFunction, /logos\[variant\] = \{ bytes, key, mime: "image\/png" \}/, 'Logo files must be buffered before the ZIP reader is closed.');
assert.match(packageImportFunction, /upload\(path, value\.bytes,/, 'Logo uploads must use the pre-buffered image bytes after archive close.');
assert.match(packageImportFunction, /Object\.keys\(logos\)\.length !== 3/, 'All three prepared logo assets must be present in the ZIP.');
assert.doesNotMatch(packageImportFunction, /value\.entry\.getData/, 'The closed ZIP reader must not be accessed during logo uploads.');

assert.match(packageImportFunction, /site_settings_drafts/, 'Logo URLs must be saved as a private branding draft.');
assert.match(app, /ONE-CLICK MENU PACKAGE IMPORT/, 'The admin interface must explain the single-ZIP import option.');
assert.match(app, /Offers & promotions/, 'Offers must remain editable in the admin panel.');
assert.match(app, /data-action="new-offer"/, 'Managers must be able to create offers without editing code.');
assert.match(app, /data-action="edit-offer"/, 'Managers must be able to edit offers without editing code.');
assert.match(sourceMenuSql, /add column if not exists source_batch text/i, 'The source menu must be explicitly identifiable for bulk publishing.');
assert.match(sourceMenuSql, /moon-menu-pdf-2026-10/, 'The guarded publish group must only include records extracted from the supplied PDF.');
assert.match(app, /function publishSourceMenuCatalog\(/, 'MOON Control must include a single guarded publish action for the real catalogue.');
assert.match(app, /items\.length!==114\|\|categoryIds\.length!==12/, 'Bulk publishing must require all 114 products and 12 categories.');
assert.match(app, /const missing=items\.filter\(item=>!item\.image_url\)/, 'Bulk publishing must remain disabled until all 114 photos are attached.');
assert.match(app, /source_batch==='moon-menu-pdf-2026-10'/, 'Only the supplied source menu records may be included in bulk publication.');
assert.match(app, /data-action="publish-source-menu"/, 'The admin must expose the guarded publish action after image upload.');
assert.match(app, /This does not publish sample items or offers/, 'The publish confirmation must exclude demo items and offers.');


assert.match(app, /const existingItem=state\.items\.find/, 'Bulk re-import must locate the existing item by name and category.');
assert.match(app, /p_item_id:existingItem\?\.id\|\|null/, 'Bulk re-import must update the existing product rather than duplicate it.');
assert.match(app, /updated\+\+/, 'Bulk import must report existing records that were updated with new photos.');



assert.match(adminSql, /create table if not exists public\.promo_codes/i, 'Promo code schema must exist.');
assert.match(adminSql, /create policy "MOON staff upload media"/i, 'Media uploads must be staff-restricted.');
assert.match(adminSql, /alter table public\.promo_codes enable row level security/i, 'Promo code RLS must stay enabled.');
assert.match(app, /moon-tour-version|tourVersion/, 'The first-visit tour must remember its version.');
assert.match(app, /Preview mode|sample content|sampleMode/i, 'Unverified menu content must be visibly marked as sample data.');
assert.match(app, /import\('https:\/\/esm\.sh\/@supabase\/supabase-js@2'\)/, 'Supabase should only be dynamically loaded when configured.');
assert.match(app, /MOON_SUPABASE_IMPORT_TIMEOUT_MS/, 'Supabase client initialization must be bounded by a timeout.');
assert.doesNotMatch(config, /service_role|sb_secret_/i, 'Do not put privileged Supabase secrets in browser config.');
assert.match(sql, /enable row level security/gi, 'RLS must be enabled in the schema.');
for (const table of ['profiles','site_settings_public','site_settings_drafts','menu_categories','menu_items','menu_variants','offers','offer_items','tour_steps','audit_logs']) {
  assert.match(sql, new RegExp(`alter table public\.${table} enable row level security`, 'i'), `RLS missing for ${table}.`);
}
assert.match(sql, /owners update profiles/i, 'Profile role updates must be owner-restricted.');
assert.match(sql, /grant insert, update, delete on public\.site_settings_public to authenticated/i, 'Authenticated content editors need grants for published settings.');
assert.ok(vercel.rewrites?.length, 'Client-side routes need a rewrite.');
assert.ok(vercel.headers?.some(h => h.headers?.some(x => x.key === 'Content-Security-Policy')), 'A Content-Security-Policy header is required.');
const csp = vercel.headers.find(h => h.headers?.some(x => x.key === 'Content-Security-Policy'))?.headers.find(x => x.key === 'Content-Security-Policy')?.value || '';
assert.match(csp, /object-src 'none'/, 'The content security policy must block embedded plugin objects.');
assert.match(gitignore, /\.env/);

assert.ok(html.includes('<title>MOON Café</title>'), 'The browser tab must display only the café name.');
assert.match(app, /function trackSiteEvent\(/, 'Public activity must be tracked through privacy-light events.');
assert.match(app, /event_type:eventType/, 'Analytics events must identify their event type.');
assert.match(app, /session_id:analyticsSessionId\(\)/, 'Analytics events must use anonymous browser-session identifiers only.');
assert.doesNotMatch(app, /navigator\.userAgent|request\.headers\.get\(['"]x-forwarded-for/i, 'Analytics must not store identifying browser/IP metadata.');
assert.match(app, /function adminInsights\(/, 'MOON Control must provide an insights and review dashboard.');
assert.match(app, /function loadAdminInsights\(/, 'Insights must load aggregated visits and review data from Supabase.');
assert.match(app, /event_type==='product_view'/, 'Product interest must be distinct from page visits.');
assert.match(app, /sales_count\s*:/, 'Menu records and CSV imports must carry recorded sales counts.');
assert.match(app, /function moderateReview\(/, 'Owners and managers must be able to moderate customer reviews.');
assert.match(app, /id==='customer-review-form'/, 'Public visitors must be able to submit ratings for moderation.');
assert.match(reviewsSql, /create table if not exists public\.customer_reviews/i, 'Customer ratings/reviews must be stored in Supabase.');
assert.match(reviewsSql, /status = 'pending'/, 'Public reviews must enter the moderation queue by default.');
assert.match(reviewsSql, /private\.moon_can_edit\(\)/, 'Only MOON content managers may moderate reviews.');
assert.match(reviewsSql, /create table if not exists public\.site_analytics_events/i, 'Privacy-light insights events must be stored in Supabase.');
assert.match(reviewsSql, /event_type in \('page_view','product_view','menu_search'\)/, 'Only page, product and menu-search event types may be inserted.');
assert.match(reviewsSql, /add column if not exists sales_count integer not null default 0/i, 'Best-seller counts must be represented as explicit sales data.');
assert.match(reviewsPolicySql, /for select to anon[\s\S]*status = 'approved'/i, 'Anonymous visitors must only be able to read approved reviews.');
assert.match(reviewsPolicySql, /idx_site_analytics_menu_item_id/, 'Analytics item references must be indexed.');
assert.match(app, /target_selector:'.home-hero'/, 'Default guided tour steps must target useful on-page sections.');
assert.match(app, /data-tour-target/, 'The guided tutorial must highlight the current target element.');
assert.match(app, /tour-replay/, 'Visitors must be able to replay the guided introduction.');
assert.match(app, /name="target_selector"/, 'Admin must allow staff to configure tour highlight targets.');
assert.match(styles, /\.tour-spotlight-root/, 'The guided tour must render a focused spotlight.');
assert.match(app, /function cupLoadingScreen\([\s\S]*moon-loader-stage/, 'Admin loading states must use the illustrated drinks loader.');
assert.match(app, /MOON_BOOT_MINIMUM_MS[^;]*1050/, 'The illustrated drinks loader should be brief without blocking first paint.');
assert.match(app, /const MOON_BOOT_EXIT_MS = 180/, 'The compact loading intro should exit promptly.');

assert.match(premium, /document\.querySelector\("\.admin-shell,\.login-screen"\)/, 'Admin and login screens must skip decorative interactions.');
assert.match(premium, /\.moon-command-overlay,.moon-palette-overlay/, 'Decorative cursor/theme overlays must be removed from MOON Control.');
assert.match(styles, /\.admin-shell \.button:hover[\s\S]*transform:none!important/, 'Admin controls must not use distracting hover transforms.');
assert.match(app, /Make time for something good\./, 'The new MOON home headline must be in the app defaults.');
assert.match(headlineSql, /Make time for something good\./, 'Existing starter headline content must be refreshed without overwriting owner custom copy.');

assert.match(app, /function logoStudioMarkup\(/, 'Brand settings must include the MOON smart logo studio.');
assert.match(app, /function removePlainLogoBackground\(/, 'Logo uploads must offer simple background removal.');
assert.match(app, /function createDarkLogoVariant\(/, 'Logo uploads must generate a contrasting dark-theme variant.');
assert.match(app, /function createLogoFavicon\(/, 'Logo uploads must generate a matching favicon.');
assert.match(app, /function logoAccentFromCanvas\(/, 'Logo colours must inform the suggested café accent palette.');
assert.match(app, /logoDarkUrl/, 'The light and dark logo asset URLs must be saved with brand settings.');
assert.match(app, /storeLogoAsset\(darkBlob,'logo-dark'\)/, 'The generated dark version must be stored in staff-managed media.');
assert.match(app, /data-logo-remove-background/, 'Background removal must be controllable from the logo editor.');
assert.match(app, /function updateLogoStudio\(/, 'The editor must show updated previews for both themes.');
assert.match(app, /document\.title = `\$\{s\.brandName \|\| 'MOON'\} Café`/, 'Runtime brand updates must not add slogans to the browser tab.');
assert.match(app, /function brandMark\([\s\S]*moon-brand-logo-dark/, 'The website must swap the logo asset when the dark theme is active.');
assert.match(styles, /body\.moon-dark \.moon-brand-logo-light/, 'The light logo must be hidden in dark mode.');
assert.match(styles, /body\.moon-dark \.moon-brand-logo-dark/, 'The contrasting logo must be shown in dark mode.');
assert.match(styles, /\.moon-logo-theme-previews/, 'MOON Control must preview both themes before publication.');
assert.match(gitignore, /\.vercel/);

assert.match(app, /قهوة وعصائر وسموذي وشاي ومشروبات مثلجة وميلك شيك/, 'The compact loader must retain its accessible Arabic description.');
assert.match(packageImportFunction, /French Coffee/, 'The importer must correct Mano Coffee to match its French Coffee Arabic label.');
assert.match(packageImportFunction, /Oreo Milkshake/, 'The importer must normalize milkshake product names.');
assert.match(packageImportFunction, /Recover deleted menu categories\/items from the bilingual source package/, 'A package retry must recreate deleted source items and categories.');
assert.match(packageImportFunction, /name_ar: record\.nameAr/, 'The importer must refresh bilingual product labels.');
assert.match(packageImportFunction, /source_batch: "moon-menu-pdf-2026-10"/, 'Restored items must retain their protected source batch marker.');
assert.match(packageImportFunction, /from\("menu_variants"\)\.delete\(\)\.eq\("menu_item_id", item\.id\)/, 'The ZIP importer must refresh existing source-product variants.');
assert.match(packageImportFunction, /from\("menu_variants"\)\.insert\(variantRows\)/, 'The ZIP importer must restore water sizes and ice-cream scoop prices.');
assert.match(packageImportFunction, /categoryErrors/, 'The ZIP importer must repair source category labels in both languages.');

assert.match(app, /function productVisual\(item,alt[\s\S]*moon-product-photo/, 'Product cards, menu-book entries and product detail views must use the same real-photo renderer.');
assert.match(app, /moonBootWaitTimer/, 'The loader intro must have a cancellable timer so it cannot hold the menu open.');
assert.match(app, /moon-book-cover-logo/, 'The printed menu cover must reuse the same logo component as the website header.');
assert.match(app, /useMoonVectorFavicon/, 'The refreshed vector MOON favicon must replace the old raster default while preserving custom admin favicons.');
assert.match(styles, /\.moon-product-photo/, 'Product photography must use the consistent premium photo treatment.');
assert.match(styles, /\.moon-book-cover-logo/, 'The menu book cover logo class must be explicitly styled and visible.');
assert.match(app, /function publicVisitDetail\(value\)/, 'Public visit details must normalize owner-facing setup prompts.');
assert.match(app, /publicVisitDetail\(s\.address\)/, 'The public site must filter address setup prompts before rendering.');
assert.match(app, /publicVisitDetail\(s\.openingHours\)/, 'The public site must filter opening-hours setup prompts before rendering.');
assert.match(app, /café address in the admin/i, 'The public visit normalizer must recognize the address setup prompt.');
assert.match(app, /add opening hours in the admin/i, 'The public visit normalizer must recognize the opening-hours setup prompt.');
const photoMapStart=app.indexOf('const MOON_PRODUCT_PHOTO_IDS = {');
const photoMapEnd=app.indexOf('\n};',photoMapStart);
assert.ok(photoMapStart>=0&&photoMapEnd>photoMapStart,'Every menu item photo must come from the maintained slug-to-photo map.');
const photoMapLines=app.slice(photoMapStart,photoMapEnd).split('\n').filter(line=>line.trim().startsWith('\"'));
const productPhotoEntries=photoMapLines.map(line=>{const splitAt=line.indexOf(':');return {slug:line.slice(0,splitAt).trim().replaceAll('\"',''),id:line.slice(splitAt+1).trim().replaceAll(',','')}});
const creditLines=photoCredits.split('\n').filter(line=>line.startsWith('| ')&&!line.includes('---')&&!line.includes('Product |'));
const creditPhotoEntries=creditLines.map(line=>{const cells=line.split('|').map(cell=>cell.trim());return {name:cells[1],slug:cells[2].replaceAll('`',''),id:cells[3].slice(1,cells[3].indexOf(']'))}});
assert.equal(productPhotoEntries.length,114,'All 114 published products need an explicit photo mapping.');
assert.equal(creditPhotoEntries.length,114,'Every published product photo needs a provenance entry.');
assert.equal(new Set(productPhotoEntries.map(entry=>entry.slug)).size,114,'Product photo slugs must be unique.');
assert.equal(new Set(productPhotoEntries.map(entry=>entry.id)).size,114,'No product photo ID may be reused.');
assert.deepEqual(productPhotoEntries.map(entry=>entry.slug+':'+entry.id).sort(),creditPhotoEntries.map(entry=>entry.slug+':'+entry.id).sort(),'Every code photo mapping must match its documented image credit.');
assert.ok(app.slice(photoMapStart,photoMapEnd).includes('\"water-soft-drinks-mojito\": 4916536'),'Still water must use the verified café water photograph.');
assert.ok(app.includes('data-fallback-src')&&app.includes('fallbackTried'),'Product images must fall back to each menu record’s uploaded image once.');
assert.ok(app.includes("brandMark('moon-book-toolbar-mark')"),'The menu book toolbar must use the café logo, not a generic glyph.');
assert.ok(app.includes('sourceAlreadyPublished'),'The import panel must not invite the owner to republish an already-live source menu.');
assert.ok(app.includes('Launch finishing touches'),'The admin overview must describe real launch tasks instead of warning that the verified menu is sample data.');
assert.ok(styles.includes('var(--menu-paper-bg)')&&styles.includes('.moon-book-page{'),'Menu book pages must follow the current palette surface.');
assert.ok(styles.includes('.moon-book-cover-logo{')&&styles.includes('background:var(--menu-paper-bg)!important'),'The cover logo must sit on a palette-matched seal.');
assert.ok(styles.includes('.moon-book-toolbar-mark{')&&styles.includes('var(--menu-paper-rule)'),'The book toolbar logo must use the book palette.');
assert.ok(styles.includes('.moon-book-stage{')&&styles.includes('color-mix(in srgb,var(--accent)'),'The book stage must respond to the selected palette.');
assert.ok(app.includes('Object.entries(icons)')&&app.includes('moon-loader-orbit'),'Admin loading states must cycle through all illustrated drinks and retain the halo/orbit artwork.');
assert.ok(app.includes("{coffee:'قهوة',juice:'عصير طازج',smoothie:'سموذي',tea:'شاي',iced:'مشروبات مثلجة',shake:'ميلك شيك'}"),'The restored admin loader must label all six drinks in Arabic.');
assert.ok(app.includes('Your live catalogue currently includes ${state.items.length} menu items across ${state.categories.length} categories.'),'The admin overview must not display a stale hard-coded menu total.');
assert.ok(styles.includes('body.moon-dark .admin-shell')&&styles.includes('color-scheme:light'),'MOON Control must keep a consistent high-contrast light workspace in public dark mode.');
assert.ok(styles.includes('.admin-shell .admin-list-row p{color:var(--admin-muted)!important'),'Admin quick-action descriptions must remain readable on their light surfaces.');
assert.match(app, /function socialLinks\(/, 'Optional social links must be rendered from published café settings.');
assert.match(app, /input\("facebook","FACEBOOK PAGE"/, 'Facebook must be editable in MOON Control.');
assert.match(app, /input\("messenger","MESSENGER LINK"/, 'Messenger must be editable in MOON Control.');
assert.match(app, /filter\(\(\[,label,url\]\)=>String\(url\|\|''\)\.trim\(\)&&safeExternal\(url\)!=='#'\)/, 'Empty and invalid social links must not appear publicly.');
assert.match(app, /Abdulrahman Saeed/, 'The owner attribution must be permanently present in the public footer.');
assert.match(app, /Infinity Studio/, 'The fixed sponsor credit must be present.');
assert.match(app, /https:\/\/web\.facebook\.com\/profile\.php\?id=61595209296621/, 'The sponsor credit must link to the exact Facebook profile.');
assert.match(app, /Nova <i>Studioz<\/i>/, 'Nova Studioz must have its own prominent developer credit.');
assert.match(app, /https:\/\/www\.instagram\.com\/nova_studioz\?xtok=cThva3h0Y2I0aHQ3/, 'The developer credit must link to the exact Instagram profile.');
assert.match(app, /data-admin-theme="\$\{state\.adminTheme\}"/, 'MOON Control must have its own independent light/dark mode setting.');
assert.match(styles, /\.admin-shell\[data-admin-theme="dark"\]/, 'MOON Control dark theme must not depend on the public site theme.');
assert.match(customRanksSql, /create table if not exists public\.staff_roles/i, 'Custom staff ranks must be persisted in the database.');
assert.match(customRanksSql, /create or replace function private\.moon_has_permission/i, 'Staff permissions must be checked by database RLS helpers.');
assert.match(customRanksSql, /foreign key \(role\) references public\.staff_roles/i, 'Profiles must be assigned to real staff rank records.');
assert.match(customPermissionSql, /private\.moon_has_permission\('menu\.edit'\)/i, 'Menu editing must have its own RLS permission.');
assert.match(customPermissionSql, /private\.moon_has_permission\('offers\.edit'\)/i, 'Offer editing must have its own RLS permission.');
assert.match(customPermissionSql, /private\.moon_has_permission\('analytics\.view'\)/i, 'Analytics reading must have its own RLS permission.');
assert.match(staffFunction, /action === "create_role"/, 'Only the secure staff function may create custom ranks.');
assert.match(staffFunction, /action === "update_role_definition"/, 'Only the secure staff function may update custom rank permissions.');
assert.match(staffFunction, /action === "delete_role"/, 'Only unused custom ranks may be deleted by the owner.');
assert.match(styles, /\.moon-mobile-dock\{/, 'The mobile quick navigation must have a dedicated premium dock layout.');
assert.match(styles, /\.moon-quick-product\{/, 'The mobile menu must have a fast, touch-friendly product-card layout.');
assert.match(styles, /\.moon-credit-developer\{/, 'The Nova Studioz credit must receive a distinctive design.');


assert.match(styles, /\.moon-loader-frame\{[\s\S]*animation:moon-drink-reveal 2\.52s/, 'Each loader drink frame must be visible and animated on the same timed cycle.');
assert.match(styles, /\.moon-loader-frame\{display:flex!important;animation:moon-drink-reveal 2\.52s/, 'The normal loader rules must display all six animated drink layers.');
assert.match(styles,/\.moon-mobile-dock\{[\s\S]*position:fixed!important[\s\S]*grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/,'Desktop and mobile must share the same five-item fixed navigation dock.');


assert.match(app, /function moonIcon\(name\)/, 'Contact and social items must use the shared icon renderer.');
assert.match(app, /function socialLinks\([\s\S]*settings\.facebook[\s\S]*settings\.messenger[\s\S]*settings\.instagram[\s\S]*settings\.tiktok[\s\S]*settings\.youtube[\s\S]*settings\.snapchat[\s\S]*settings\.xSocial/, 'All configured social channels must be available through one shared social renderer.');
assert.match(app, /function aboutPage\(\)[\s\S]*publicVisitDetail\(s\.address\)[\s\S]*publicVisitDetail\(s\.openingHours\)/, 'The About page must read live café location and opening hours.');
assert.match(app, /https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/, 'The About page must create a real Google Maps directions link from the saved address.');
assert.match(app, /output=embed/, 'The About page must include an embedded map when an address is configured.');
assert.match(app, /href="tel:/, 'The About page must expose tap-to-call phone links.');
assert.match(app, /href="mailto:/, 'The About page must expose a direct email link.');
assert.match(app, /whatsappUrl\(whatsapp\)/, 'The About page must expose the configured WhatsApp contact link.');
assert.match(app, /moon-about-socials/, 'The About page must render configured social channels together.');
assert.match(app, /moon-about-map-placeholder/, 'The About page must handle a missing address without inventing a location.');
assert.match(styles, /\.moon-about-details-grid\{[\s\S]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/, 'About contact cards must use a responsive grid.');
assert.match(styles, /@media\(max-width:560px\)[\s\S]*\.moon-about-details-grid\{grid-template-columns:minmax\(0,1fr\)\}/, 'About contact cards must fit narrow phones.');
assert.match(styles, /@media\(max-width:760px\)[\s\S]*\.admin-topbar\{[\s\S]*flex-wrap:wrap/, 'MOON Control topbar must wrap correctly on phones.');
assert.match(styles, /\.mobile-admin-head\{[\s\S]*overflow-x:auto/, 'Phone users must be able to reach every permitted Admin section.');
assert.match(styles, /@media\(min-width:761px\)[\s\S]*\.mobile-admin-head\{display:none!important\}/, 'Desktop Admin must retain the full sidebar instead of the mobile section switcher.');
assert.match(styles, /\.admin-table-wrap\{-webkit-overflow-scrolling:touch/, 'Admin data tables must scroll horizontally on touch screens without overflowing the page.');
assert.match(styles, /@media\(max-width:380px\)[\s\S]*\.admin-metrics\{grid-template-columns:minmax\(0,1fr\)\}/, 'The Admin dashboard must collapse safely on the narrowest phone widths.');


assert.match(app, /const aboutEyebrow=s\.aboutPageEyebrow/, 'The About hero label must follow the published Admin setting.');
assert.match(app, /s\.aboutPageTitle\|\|s\.aboutTitle/, 'The About page title must prioritize its editable page-specific field.');
assert.match(app, /s\.aboutPageBody\|\|s\.aboutText/, 'The About page introduction must prioritize its editable page-specific field.');
assert.match(app, /aboutQuote\?'<blockquote class="moon-about-quote"/, 'The optional About quote must render only when configured.');
assert.match(app, /aboutPageTitle","ABOUT PAGE TITLE"/, 'The Admin content editor must call this the About page, not Our Story.');
assert.match(app, /aboutPageBody","ABOUT PAGE INTRODUCTION"/, 'The Admin content editor must expose the About introduction field.');
assert.match(app, /esc\(aboutEyebrow\)\+'<\/div><h1/, 'The About hero eyebrow must be correctly closed before its heading.');
assert.match(styles, /\.moon-about-quote\{/, 'The optional About quote must have its own responsive editorial treatment.');

assert.match(app, /function uniqueMenuItemSlug\(/, 'Products with repeated names must receive unique slugs.');
assert.match(app, /slug:uniqueMenuItemSlug\(name,id\)/, 'Product saves must use the unique slug generator.');
assert.match(app, /function renderItemForm\([\s\S]*class="moon-admin-advanced"/, 'Optional product details must be grouped into a collapsible section.');
assert.match(app, /name="description" maxlength="1000"/, 'Product descriptions must be optional during quick creation.');
assert.match(app, /moonImageUploading/, 'Product saves must wait for an image upload to finish.');
assert.match(app, /function filterAdminMenuRows\(/, 'Admin catalogue filters and search must share one implementation.');
assert.match(app, /data-menu-row data-published=/, 'Admin catalogue rows must expose explicit publication state.');
assert.match(app, /id="admin-menu-search"/, 'The admin product catalogue must be searchable.');
assert.match(app, /function formatOpeningHours\(value\)/, 'Opening hours must be displayed as readable day-by-day lines.');
assert.match(app, /input\("website","CAFÉ WEBSITE"/, 'The café website must be editable in MOON Control.');
assert.match(app, /\['website','Website',settings\.website\]/, 'The café website must use the shared icon and safe-link renderer.');
assert.match(styles, /\.moon-admin-advanced\{/, 'Product editor optional settings must be visually grouped.');
assert.match(styles, /\.moon-admin-menu-search\{/, 'Admin catalogue search must be responsive.');
assert.match(styles, /\.moon-item-editor\{/, 'Product editor dialogs must have a dedicated responsive layout.');
assert.match(styles, /@media\(max-width:760px\)[\s\S]*\.moon-item-form \.form-grid\{[^}]*grid-template-columns:minmax\(0,1fr\)/, 'Product forms must use one column on phones.');

assert.ok(app.includes("$('.admin-tabs [data-action=\"admin-menu-filter\"]')"), 'The menu filter handler must update all filter tabs using the query-all helper.');

assert.match(app, /if\(button\.classList\.contains\('modal-backdrop'\)&&event\.target!==button\)return/, 'Clicking inside an admin dialog must not trigger its backdrop close action.');
assert.match(app, /else if\(action==='close-modal'\) closeActiveModal\(\)/, 'Explicit Cancel and Close controls must close the dialog.');
assert.match(app, /is_published:true,variants:\[\],currency:state\.settings\.currency/, 'New products must default to published while existing drafts retain their state.');
assert.match(app, /data-filter="drafts"/, 'Admin menu must provide a dedicated drafts filter.');
assert.match(app, /data-menu-row data-published=/, 'Inventory rows must expose the stored publish flag.');
assert.match(app, /category\.is_published\?'<small class="moon-admin-hidden-category"/, 'Products in hidden categories must be flagged.');
assert.match(app, /function mapLocationData\(/, 'About maps must resolve from coordinates, a search override, or the address.');
assert.match(app, /input\("mapSearch","GOOGLE MAPS SEARCH OVERRIDE"/, 'Map search override must be editable in MOON Control.');
assert.match(app, /input\("mapLatitude","MAP PIN LATITUDE"/, 'Map latitude must be editable in MOON Control.');
assert.match(app, /input\("mapLongitude","MAP PIN LONGITUDE"/, 'Map longitude must be editable in MOON Control.');
assert.match(app, /Enter both map coordinates, or leave both empty/, 'Map coordinates must be validated as a complete pair.');
assert.match(app, /map\.directionsUrl/, 'About directions must use the configured map pin.');

assert.match(app,/MOON_SUPABASE_REQUEST_TIMEOUT_MS = 10000/,'Every Supabase HTTP request must have a firm timeout.');
assert.match(app,/db: \{ retry:false \}/,'PostgREST retry backoff must not leave admin saves spinning indefinitely.');
assert.match(app,/data-image-url-target/,'Admin image URL fields must support explicit preview before save.');
assert.match(app,/await validateAdminImageFields\(form\)/,'Product saves must wait for all supplied image previews to load.');
assert.match(app,/moonClickSubmit/,'Product creation must only submit from the explicit Save Item button.');
assert.match(app,/CONNECTED':retrying\?'RECONNECTING'/,'Admin must distinguish a working database from a delayed realtime channel.');
assert.match(app,/if\(deferRender\)void refresh\.then/,'Admin shell must render without waiting for the full catalogue refresh.');
assert.match(app,/MOON_BOOT_MINIMUM_MS.*1050/,'The first-visit loading intro must stay brief.');
assert.match(premium,/matchMedia\("\(max-width: 760px\)"\)\.matches\) return/,'Back-to-top control must not be created on phones.');
assert.match(styles,/\.moon-back-top\{display:none!important\}/,'Back-to-top control must be hidden at phone breakpoints.');
assert.match(styles,/modal-root\[data-admin-theme="dark"\]/,'Admin modal portals must follow the selected dark theme.');
assert.match(styles,/env\(safe-area-inset-bottom/,'Phone layouts must respect iOS safe-area insets.');
assert.match(html,/viewport-fit=cover/,'The viewport must enable safe-area layout on iPhones.');
assert.match(app,/function normalizeAdminImageUrl/,'Admin image links must normalize public share URLs.');
assert.match(app,/drive\.google\.com\/thumbnail/,'Google Drive share links must be converted to image previews.');
assert.match(app,/await validateAdminImageFields\(form\)/,'Admin image fields must validate before the relevant form is saved.');
assert.match(app,/function isLegacyMenuThumbnail\(value\)/,'Imported price-stamped catalogue thumbnails must be identified and skipped on the public menu.');
assert.match(app,/const customSource=storedImage===.*isLegacyMenuThumbnail\(storedImage\)/,'Images intentionally set through MOON Control must remain in use while legacy import thumbnails are bypassed.');
assert.match(app,/const source=customSource\|\|pexelsSource/,'Product-specific catalogue photography must remain the default when no intentional admin image is set.');
assert.match(app,/async function deleteAdminRecord\(table,id\)/,'Admin delete actions must verify the deleted record.');
assert.match(app,/\.select\('id'\)\.maybeSingle\(\)/,'Admin delete actions must check that a row was actually deleted.');
assert.match(app,/data-action="delete-item"/,'The menu admin must render a product delete control.');
assert.match(app,/else if\(action==='delete-item'\) await deleteItem\(button\.dataset\.id\)/,'Product delete clicks must reach the verified delete action.');
assert.match(app,/data-action="delete-offer"/,'The offers admin must render a delete control.');
assert.match(app,/else if\(action==='delete-offer'\) await deleteOffer\(button\.dataset\.id\)/,'Offer delete clicks must reach the verified delete action.');
assert.match(app,/data-action="delete-category"/,'The category admin must render a delete control.');
assert.match(app,/action==="delete-category"\)await deleteCategory\(button\.dataset\.id\)/,'Category delete clicks must reach the verified delete action.');
assert.match(app,/data-action=\\\"delete-promo-code\\\"/,'The promo code admin must render a delete control.');
assert.match(app,/action==="delete-promo-code"\)await deletePromoCode\(button\.dataset\.id\)/,'Promo-code delete clicks must reach the verified delete action.');
assert.match(app,/deleteAdminRecord\('menu_items',id\)/,'Product deletion must target menu_items.');
assert.match(app,/deleteAdminRecord\('offers',id\)/,'Offer deletion must target offers.');
assert.match(app,/deleteAdminRecord\("menu_categories",id\)/,'Category deletion must target menu_categories.');
assert.match(app,/deleteAdminRecord\("promo_codes",id\)/,'Promo-code deletion must target promo_codes.');
assert.match(styles,/\.admin-shell\[data-admin-theme="dark"\] \.confirm-delete\{[\s\S]*?color:#f0b5aa[\s\S]*?background:#332522/,'Delete controls must remain legible in the admin dark theme.');
assert.match(styles,/--muted:#6f7068/,'Moonlight muted copy must meet the readable contrast target.');
assert.match(styles,/body\[data-moon-palette="matcha"\][^{]*\{[^}]*--muted:#626d59[^}]*--accent:#5f734e/,'Matcha light theme must use readable muted and accent colors.');
assert.match(styles,/body\[data-moon-palette="rosewood"\][^{]*\{[^}]*--muted:#765f5a[^}]*--accent:#965a56/,'Rosewood light theme must use readable muted and accent colors.');
assert.match(styles,/body\[data-moon-palette="blue-hour"\][^{]*\{[^}]*--muted:#5b6a75[^}]*--accent:#4d7086/,'Blue Hour light theme must use readable muted and accent colors.');
assert.match(premium,/function applyTheme\(isDark, persist\)[\s\S]*?getPropertyValue\("--paper"\)/,'Browser theme-color metadata must follow the active palette after day/night changes.');
assert.match(app,/aria-pressed=/,'Quick and book view controls must expose their selected state.');
assert.match(styles,/\.moon-quick-product\{[\s\S]*?border:0!important/,'Quick-view product tiles must not have individual card containers.');
assert.match(styles,/\.moon-menu-paper \.moon-menu-view-controls/,'Menu view controls must remain inside the main paper surface.');
assert.match(styles,/\.moon-menu-page \.moon-menu-paper\{[\s\S]*?background:transparent!important[\s\S]*?box-shadow:none!important/,'The oversized menu background panel must be removed.');
assert.match(styles,/\.moon-menu-page \.moon-menu-paper:before\{[\s\S]*?display:none!important/,'The decorative inset menu border must be removed with the panel.');
assert.match(styles,/\.moon-menu-page \.moon-menu-paper \.category-pills\{[\s\S]*?overflow-x:auto/,'Mobile menu categories must be swipe-scrollable rather than forcing a tall stack.');
assert.match(styles,/\.moon-menu-page \.moon-menu-paper \.moon-book-stage\{[\s\S]*?background:transparent[\s\S]*?box-shadow:none/,'The book stage must not recreate a large backdrop on phones.');

assert.match(html,/rel="manifest" href="\/manifest\.webmanifest"/,'The app shell must link its PWA manifest.');
assert.match(app,/navigator\.serviceWorker\.register\('\/sw\.js'/,'The app must register its service worker.');
assert.match(manifest,/"display"\s*:\s*"standalone"/,'The PWA must support standalone installation.');
assert.match(manifest,/"src"\s*:\s*"\/icon-192\.svg"/,'The PWA must declare a small install icon.');
assert.match(serviceWorker,/startsWith\("\/rest\/"\)[\s\S]*startsWith\("\/auth\/"\)/,'The service worker must bypass live data and auth requests.');
assert.match(keepAlive,/schedule:[\s\S]*cron:[\s\S]*rest\/v1\/\$table\?select=\*&limit=1/,'The scheduled Supabase check must use the read-only REST Data API.');
assert.match(keepAlive,/menu_items/,'The scheduled Supabase check must include menu data.');
assert.match(app,/function eventsPage\(\)/,'The public Events page must exist.');
assert.match(app,/function adminEvents\(\)/,'The admin Events calendar must exist.');
assert.match(app,/function renderEventForm\(event\)/,'The bilingual event editor must exist.');
assert.match(app,/async function saveEvent\(form\)/,'The event editor must save to Supabase.');
assert.match(eventSql,/create table if not exists public\.events/,'The events migration must create the events table.');
assert.match(eventSql,/events\.edit/,'The event migration must grant the manager event permission.');
assert.match(descriptionsSql,/description_ar = case/,'The bilingual product-description migration must populate Arabic copy.');
assert.match(app,/function priceAfterOffer\(item,basePrice\)/,'Linked offers must calculate a per-product sale price.');
assert.match(app,/function menuPromotionsMarkup\(\)/,'Active offers must render inside the menu.');
assert.match(app,/function activeOfferForItem\(item\)/,'Individual menu prices must only discount explicitly linked products.');
assert.match(app,/menu_item_ids/,'Offer editors must be able to link offers to menu products.');
assert.match(app,/moon-developer-person[\s\S]*Aly Aboelneel[\s\S]*moon-developer-person[\s\S]*Almuddaththir/,'The footer must show each developer in a separate credit entry.');
assert.match(styles,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/,'Footer credits must be aligned in three equal desktop columns.');
assert.match(premium,/function applyGlass\(enabled, persist\)/,'Appearance Studio must expose the Glass Morphism setting.');
assert.match(premium,/safeStore\.get\(GLASS_KEY\) !== "off"/,'Glass Morphism must be on by default.');
assert.match(styles,/\.moon-glass-enabled \.site-header/,'Glass Morphism must style the navigation with the active palette.');
assert.match(app,/\.moon-menu-view-switch \[data-view\]/,'The menu view selector must remain wired.');
assert.doesNotMatch(app,/(?<!\$)\$\([^)]*\)\.forEach\(/,'Do not call forEach on a single querySelector result.');
assert.match(app,/function header\(active=''\)[\s\S]*brandBlock\(\)[\s\S]*languageToggle\(\)/,'The top header must remain branded and no longer duplicate the floating navigation.');
assert.match(app,/function mobileBottomNavigation\(\)[\s\S]*moonIcon\(link\.icon\)/,'The floating navigation must use icon-only accessible destinations.');

assert.match(app,/offer\.offer_price==null/,'A fixed-price offer without an amount must not discount a product to zero.');
assert.match(app,/app\.classList\.add\('moon-route-arrive'\)/,'SPA route changes must trigger the directional slide animation.');
assert.match(app,/toIndex<fromIndex\?'back':'forward'/,'Route slide direction must follow the five-item navigation order.');
assert.match(app,/data-action="book-fullscreen"/,'Booky must offer a full-screen mode.');
assert.match(app,/id="moon-book-fullscreen-shell"[^\n]*aria-label=[^\n]*Booky full-screen reader/,"Booky must have a dedicated fullscreen reader shell.");
assert.match(app,/data-action="book-fullscreen-exit"/,"Booky fullscreen must contain a dedicated exit control.");
assert.match(app,/shell\.requestFullscreen\(\{navigationUI:'hide'\}\)/,'Booky should request native fullscreen on browsers that support it.');
assert.match(app,/document\.body\.appendChild\(shell\)/,'Booky fallback fullscreen must move the reader outside transformed page containers.');
assert.match(app,/function exitBookFullscreen\(\)/,'Booky must provide a reliable exit path.');
assert.match(app,/function updateBookFullscreenToggle\(\)/,'The Booky full-screen control must only appear in Booky mode.');
assert.match(serviceWorker,/refreshableAsset/,'The PWA must fetch fresh app scripts/styles with a cached offline fallback.');

assert.match(app,/function syncPublicNavigationDock\(\)[\s\S]*document\.body\.insertAdjacentHTML\('beforeend',mobileBottomNavigation\(\)\)/,'The public dock must be mounted directly under body, outside the animated app root.');
assert.match(app,/const x=active\.offsetLeft[\s\S]*indicator\.style\.transform/,'The selected dock indicator must use the active icon actual measured position.');
assert.match(app,/syncPublicNavigationDock\(\);/,'Public navigation must stay synchronized after SPA renders.');
assert.doesNotMatch(app,/app\.insertAdjacentHTML\('beforeend',mobileBottomNavigation\(\)\)/,'The fixed dock must not be nested inside the animated app root.');
assert.match(styles,/\.moon-mobile-dock\{[\s\S]*position:fixed!important/,'The five-item dock must float above the page on desktop and mobile.');
assert.match(styles,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/,'The floating dock must contain five equal icon positions.');
assert.match(styles,/#moon-public-dock-root\.moon-mobile-dock\{[\s\S]*position:fixed!important[\s\S]*z-index:1200!important/,'The body-level five-icon dock must float above all normal page content.');
assert.match(styles,/\.moon-book-fullscreen-shell:fullscreen[\s\S]*height:100dvh!important[\s\S]*overflow:hidden!important/,'Booky fullscreen must fit a fixed viewport without page scrolling.');
assert.match(styles,/\.moon-book-fullscreen-fallback-active>#app\{visibility:hidden!important\}/,'The fallback fullscreen reader must hide the underlying page.');
assert.match(styles,/html\.moon-glass-enabled body/,'Glass Morphism must be the page-wide visual surface system.');
assert.match(styles,/\.moon-glass-enabled :is\([\s\S]*\.admin-card[\s\S]*\.moon-event-card/,'Glass Morphism must also cover admin cards and public event cards.');
assert.match(app,/moon-developer-team[\s\S]*Aly Aboelneel[\s\S]*Almuddaththir/,'Both developers must have separate, professionally arranged credit entries.');
assert.doesNotMatch(app,/moon-pwa-install|install-pwa|beforeinstallprompt|updatePwaInstallButtons/,'Install controls must remain native browser UI with no custom download button.');
console.log(`MOON checks passed: ${requiredFiles.length} required files, premium interactions/theme, image previews and priority, verified admin deletions, card-free selectable menu modes, responsive phone safe areas, bounded Supabase requests, RLS policies, route rewrite, CSP, and secret hygiene.`);
