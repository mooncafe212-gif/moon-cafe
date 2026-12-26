// Install icon built from the logo published in MOON Control, so the app matches the website.
import sharp from 'sharp';

const SUPABASE = 'https://owooymrhddehjgpegwqu.supabase.co';
const KEY = 'sb_publishable_DoNG2Q4h4FM46IzFnnRppA_Z0b5Tv9j'; // public browser key, same as config.js

export default async function handler(req, res) {
  const size = [180, 192, 512].includes(Number(req.query.size)) ? Number(req.query.size) : 512;
  const maskable = req.query.purpose === 'maskable';
  try {
    const read = await fetch(`${SUPABASE}/rest/v1/site_settings_public?id=eq.main&select=config`, {
      headers: { apikey: KEY }, signal: AbortSignal.timeout(6000)
    });
    const config = (await read.json())[0]?.config || {};
    const url = new URL(config.logoUrl || config.faviconUrl);
    if (url.origin !== SUPABASE) throw new Error('Logo is not stored in MOON media.');
    const file = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!file.ok) throw new Error('Logo could not be downloaded.');
    // Maskable icons get extra margin so round launchers never cut the logo.
    const box = Math.round(size * (maskable ? 0.64 : 0.82));
    const logo = await sharp(Buffer.from(await file.arrayBuffer()))
      .resize(box, box, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png().toBuffer();
    const paper = /^#[0-9a-f]{6}$/i.test(config.paper || '') ? config.paper : '#f7f5f0';
    const png = await sharp({ create: { width: size, height: size, channels: 4, background: paper } })
      .composite([{ input: logo, gravity: 'center' }]).png().toBuffer();
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
    res.status(200).send(png);
  } catch (error) {
    console.warn('MOON icon fallback:', error.message);
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, '/icon-fallback.png');
  }
}
