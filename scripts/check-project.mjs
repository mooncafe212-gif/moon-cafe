import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const requiredFiles = [
  'index.html', 'app.js', 'config.js', 'styles.css', 'favicon.svg',
  'robots.txt', 'vercel.json', 'supabase/migrations/001_initial_schema.sql'
];
for (const file of requiredFiles) {
  await access(new URL(`../${file}`, import.meta.url));
}

const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../config.js', import.meta.url), 'utf8');
const sql = await readFile(new URL('../supabase/migrations/001_initial_schema.sql', import.meta.url), 'utf8');
const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const gitignore = await readFile(new URL('../.gitignore', import.meta.url), 'utf8');

assert.match(app, /moon-control/, 'The private admin route must exist.');
assert.match(app, /ensureAdminSession/, 'Admin sessions must be checked.');
assert.match(app, /moon-tour-version|tourVersion/, 'The first-visit tour must remember its version.');
assert.match(app, /Preview mode|sample content|sampleMode/i, 'Unverified menu content must be visibly marked as sample data.');
assert.match(app, /await import\('https:\/\/esm\.sh\/@supabase\/supabase-js@2'\)/, 'Supabase should only be dynamically loaded when configured.');
assert.doesNotMatch(config, /service_role|sb_secret_/i, 'Do not put privileged Supabase secrets in browser config.');
assert.match(sql, /enable row level security/gi, 'RLS must be enabled in the schema.');
for (const table of ['profiles','site_settings_public','site_settings_drafts','menu_categories','menu_items','menu_variants','offers','offer_items','tour_steps','audit_logs']) {
  assert.match(sql, new RegExp(`alter table public\.${table} enable row level security`, 'i'), `RLS missing for ${table}.`);
}
assert.match(sql, /owners update profiles/i, 'Profile role updates must be owner-restricted.');
assert.match(sql, /grant insert, update, delete on public\.site_settings_public to authenticated/i, 'Authenticated content editors need grants for published settings.');
assert.ok(vercel.rewrites?.length, 'Client-side routes need a rewrite.');
assert.ok(vercel.headers?.some(h => h.headers?.some(x => x.key === 'Content-Security-Policy')), 'A Content-Security-Policy header is required.');
assert.match(gitignore, /\.env/);
assert.match(gitignore, /\.vercel/);
console.log(`MOON checks passed: ${requiredFiles.length} required files, admin/tour markers, RLS coverage, route rewrite, CSP, and secret hygiene.`);
