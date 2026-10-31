import { createClient } from "npm:@supabase/supabase-js@2";
import { BlobReader, BlobWriter, ZipReader } from "https://deno.land/x/zipjs/index.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(data: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}
function fail(message: string, status = 400) {
  return response({ error: message }, status);
}
function parseKeyMap(value: string | undefined): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed as Record<string, string> : {};
  } catch { return {}; }
}
function slugify(value: string): string {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function parseCsv(source: string): Record<string, string>[] {
  const text = source.replace(/^\uFEFF/, "");
  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
  const matrix: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === delimiter && !quoted) {
      row.push(cell); cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some(value => value.trim())) matrix.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some(value => value.trim())) matrix.push(row);
  if (matrix.length < 2) throw new Error("The ZIP must contain a CSV header and at least one product row.");
  const headers = matrix.shift()!.map(value => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  return matrix.map(values => Object.fromEntries(headers.map((header, i) => [header, String(values[i] ?? "").trim()])));
}
function contentType(name: string): string | null {
  const ext = name.toLowerCase().split(".").pop();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "avif") return "image/avif";
  return null;
}
function bytesMatchType(bytes: Uint8Array, mime: string): boolean {
  if (mime === "image/jpeg") return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png") return bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return true;
}
async function withConcurrency<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  const errors: string[] = [];
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      try { await worker(items[index]); }
      catch (error) { errors.push(error instanceof Error ? error.message : String(error)); }
    }
  });
  await Promise.all(runners);
  return errors;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return fail("Method not allowed.", 405);

  try {
    const url = Deno.env.get("SUPABASE_URL") || "";
    const publishableMap = parseKeyMap(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"));
    const secretMap = parseKeyMap(Deno.env.get("SUPABASE_SECRET_KEYS"));
    const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || publishableMap.default || Object.values(publishableMap)[0] || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || secretMap.default || Object.values(secretMap)[0] || "";
    if (!url || !publishableKey || !serviceKey) return fail("MOON server storage is not configured.", 503);

    const authorization = req.headers.get("Authorization") || "";
    const bearer = authorization.match(/^Bearer\s+(.+)$/i);
    if (!bearer) return fail("Sign in to MOON Control first.", 401);

    const caller = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: authData, error: authError } = await caller.auth.getUser(bearer[1]);
    if (authError || !authData.user) return fail("Your MOON session could not be verified. Sign in again.", 401);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const actorId = authData.user.id;
    const { data: actor, error: actorError } = await admin.from("profiles")
      .select("id,email,role,is_active").eq("id", actorId).maybeSingle();
    if (actorError) throw actorError;
    if (!actor || actor.is_active === false || !["owner", "manager"].includes(actor.role)) {
      return fail("Only an active MOON owner or manager can import the menu package.", 403);
    }

    const form = await req.formData();
    const archive = form.get("package");
    if (!(archive instanceof File) || !archive.name.toLowerCase().endsWith(".zip")) {
      return fail("Choose the MOON menu import ZIP package.");
    }
    if (archive.size > 12 * 1024 * 1024) return fail("The ZIP must be smaller than 12 MB.");
    const reader = new ZipReader(new BlobReader(archive));
    let entries: Awaited<ReturnType<typeof reader.getEntries>>;
    try { entries = await reader.getEntries(); }
    catch { await reader.close(); return fail("The ZIP could not be opened. Please use the supplied MOON package."); }

    const csvEntry = entries.find(entry => !entry.directory && entry.filename.replace(/\\/g, "/").endsWith("/moon-menu-import.csv"));
    if (!csvEntry) { await reader.close(); return fail("The ZIP does not contain moon-menu-import.csv."); }
    const csvBlob = await csvEntry.getData(new BlobWriter("text/plain"));
    const rows = parseCsv(await csvBlob.text());
    if (rows.length < 1 || rows.length > 300) { await reader.close(); return fail("The package must contain between 1 and 300 menu rows."); }

    const imagePrefix = "moon_menu_import_package/images/";
    const imageEntries = entries.filter(entry => !entry.directory && entry.filename.replace(/\\/g, "/").startsWith(imagePrefix));
    const imageByName = new Map<string, typeof imageEntries[number]>();
    for (const entry of imageEntries) {
      const normalized = entry.filename.replace(/\\/g, "/");
      const basename = normalized.split("/").pop()!.toLowerCase();
      if (!basename || imageByName.has(basename)) { await reader.close(); return fail("The ZIP contains duplicate product image filenames."); }
      imageByName.set(basename, entry);
    }

    const categoryOrder: Record<string, number> = {
      "smoothies": 1, "milkshakes": 2, "fresh-juice": 3, "coffee": 4,
      "tea-hot-drinks": 5, "soft-drinks-mojito": 6, "iced-coffee-frappe": 7,
      "ice-cream": 8, "lattes": 9, "cappuccino-hot-drinks": 10,
      "signature-smoothies": 11, "fruit-milk-smoothies": 12
    };
    const records = rows.map((row, index) => {
      const sourceName = row.name || row.product || row.item_name || "";
      const category = row.category || row.section || "";
      const nameAr = row.name_ar || row.arabic_name || "";
      const categoryAr = row.category_ar || row.category_name_ar || "";
      const imageName = (row.image || row.image_url || "").split("/").pop()!.toLowerCase();
      const price = Number(row.price || row.base_price);
      if (!sourceName || !category || !imageName) throw new Error("CSV row " + (index + 2) + " needs a product name, category and image filename.");
      if (!Number.isFinite(price) || price < 0) throw new Error("CSV row " + (index + 2) + " needs a valid price.");
      const slug = slugify(sourceName) + "-" + slugify(category);
      if (!imageByName.has(imageName)) throw new Error("Missing image file " + imageName + " for " + sourceName + ".");
      const corrections: Record<string, string> = {
        "mano-coffee-coffee": "French Coffee", "hot-cedar-tea-hot-drinks": "Hot Cider",
        "carmel-latte-lattes": "Caramel Latte", "sun-shine-soft-drinks-mojito": "Sunshine",
        "sun-rise-soft-drinks-mojito": "Sunrise", "ice-latte-iced-coffee-frappe": "Iced Latte",
        "ice-cappuccino-iced-coffee-frappe": "Iced Cappuccino", "ice-coffee-iced-coffee-frappe": "Iced Coffee",
        "ice-mocha-iced-coffee-frappe": "Iced Mocha", "ice-spanish-latte-iced-coffee-frappe": "Iced Spanish Latte",
        "ice-coffee-pistachio-iced-coffee-frappe": "Iced Pistachio Coffee",
        "milk-shake-oreo-milkshakes": "Oreo Milkshake", "milk-shake-classic-milkshakes": "Classic Milkshake",
        "milk-shake-cashew-milkshakes": "Cashew Milkshake", "milk-shake-lotus-milkshakes": "Lotus Milkshake",
        "milk-shake-nutella-milkshakes": "Nutella Milkshake", "milk-shake-brownies-milkshakes": "Brownie Milkshake",
        "milk-shake-twinkies-milkshakes": "Twinkies Milkshake", "milk-shake-mega-milkshakes": "Mega Milkshake",
        "milk-shake-kinder-milkshakes": "Kinder Milkshake", "milk-shake-snickers-milkshakes": "Snickers Milkshake",
        "milk-shake-oreo-lotus-milkshakes": "Oreo & Lotus Milkshake", "milk-shake-kitkat-milkshakes": "KitKat Milkshake",
        "milk-shake-fruits-milkshakes": "Fruit Milkshake", "milk-shake-pistachio-milkshakes": "Pistachio Milkshake",
        "milk-shake-mango-with-kiwi-milkshakes": "Mango & Kiwi Milkshake",
        "milk-shake-oreo-filling-milkshakes": "Oreo Filling Milkshake"
      };
      const arabicCorrections: Record<string, string> = {
        "macchiato-cappuccino-hot-drinks": "ماكياتو",
        "strawberry-lemon-soft-drinks-mojito": "فراولة وليمون"
      };
      const variants = (row.variants || "").split("|").map((part: string) => {
        const splitAt = part.lastIndexOf(":");
        if (splitAt < 1) return null;
        const variantName = part.slice(0, splitAt).trim();
        const value = Number(part.slice(splitAt + 1).trim());
        return variantName && Number.isFinite(value) && value >= 0 ? { name: variantName, price: value } : null;
      }).filter(Boolean) as {name:string;price:number}[];
      return {
        sourceName, name: corrections[slug] || sourceName, nameAr: arabicCorrections[slug] || nameAr,
        category, categoryAr, categorySlug: slugify(category), slug, imageName, price,
        currency: (row.currency || "EGP").toUpperCase(), sortOrder: Number(row.index) + 1 || index + 1,
        description: row.description || "", descriptionAr: row.description_ar || "",
        variants, tags: (row.tags || "").split(/[|;]/).map((v: string) => v.trim()).filter(Boolean),
        allergens: (row.allergens || "").split(/[|;]/).map((v: string) => v.trim()).filter(Boolean),
        available: !/^(0|false|no|n)$/i.test(row.available || ""),
        featured: /^(1|true|yes|y)$/i.test(row.featured || ""),
        salesCount: Math.max(0, Number(row.sales_count) || 0),
        entry: imageByName.get(imageName)!
      };
    });
    const uniqueSlugs = new Set(records.map(record => record.slug));
    if (uniqueSlugs.size !== records.length) { await reader.close(); return fail("The CSV contains duplicate product names within a category."); }
    const matchedImages = new Set(records.map(record => record.imageName));
    if (matchedImages.size !== records.length || records.length !== imageEntries.length) {
      await reader.close(); return fail("The CSV rows and product image files do not match one-to-one. Expected " + records.length + " rows and images, found " + imageEntries.length + " images.");
    }

    const filesByName = new Map<string, { bytes: Uint8Array; mime: string }>();
    const preflightErrors: string[] = [];
    let totalImageBytes = 0;
    for (const record of records) {
      if (filesByName.has(record.imageName)) continue;
      const entry = record.entry;
      const mime = contentType(record.imageName);
      if (!mime) { preflightErrors.push("Unsupported image: " + record.imageName); continue; }
      const blob = await entry.getData(new BlobWriter());
      if (blob.size > 8 * 1024 * 1024) { preflightErrors.push(record.imageName + " exceeds 8 MB."); continue; }
      totalImageBytes += blob.size;
      if (totalImageBytes > 20 * 1024 * 1024) { preflightErrors.push("The extracted product images exceed the 20 MB safety limit."); break; }
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (!bytesMatchType(bytes, mime)) { preflightErrors.push(record.imageName + " is not a valid " + mime + " image."); continue; }
      filesByName.set(record.imageName, { bytes, mime });
    }

    const logos: Record<string, { bytes: Uint8Array; key: string; mime: string }> = {};
    const logoPrefix = "moon_menu_import_package/logo/";
    for (const entry of entries.filter(entry => !entry.directory && entry.filename.replace(/\\/g, "/").startsWith(logoPrefix))) {
      const filename = entry.filename.replace(/\\/g, "/").split("/").pop()!.toLowerCase();
      const key = filename === "moon-logo-transparent.png" ? "logoUrl"
        : filename === "moon-logo-dark.png" ? "logoDarkUrl"
        : filename === "moon-favicon.png" ? "faviconUrl" : "";
      if (!key) continue;
      const blob = await entry.getData(new BlobWriter());
      if (blob.size > 8 * 1024 * 1024) { preflightErrors.push(filename + " exceeds 8 MB."); continue; }
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (!bytesMatchType(bytes, "image/png")) { preflightErrors.push(filename + " is not a valid PNG."); continue; }
      const variant = key === "logoUrl" ? "primary" : key === "logoDarkUrl" ? "dark" : "favicon";
      logos[variant] = { bytes, key, mime: "image/png" };
    }
    if (Object.keys(logos).length !== 3) preflightErrors.push("The ZIP must include the primary logo, dark-theme logo and favicon.");
    await reader.close();
    if (preflightErrors.length) return fail(preflightErrors.slice(0, 10).join(" "));

    // Recover deleted menu categories/items from the bilingual source package before attaching photos.
    const categorySlugs = [...new Set(records.map(record => record.categorySlug))];
    const { data: dbCategories, error: categoryReadError } = await admin.from("menu_categories")
      .select("id,slug,name,name_ar").in("slug", categorySlugs);
    if (categoryReadError) throw categoryReadError;
    const categoryBySlug = new Map((dbCategories || []).map(category => [category.slug, category]));
    const missingCategories = records.filter(record => !categoryBySlug.has(record.categorySlug));
    const categorySeeds = [...new Map(missingCategories.map(record => [record.categorySlug, {
      name: record.category, name_ar: record.categoryAr, slug: record.categorySlug,
      description: "", sort_order: categoryOrder[record.categorySlug] || record.sortOrder, is_published: false
    }])).values()];
    if (categorySeeds.length) {
      const { error } = await admin.from("menu_categories").upsert(categorySeeds, { onConflict: "slug", ignoreDuplicates: true });
      if (error) throw error;
      const { data: refreshedCategories, error: refreshError } = await admin.from("menu_categories")
        .select("id,slug,name,name_ar").in("slug", categorySlugs);
      if (refreshError) throw refreshError;
      for (const category of refreshedCategories || []) categoryBySlug.set(category.slug, category);
    }

    const slugs = records.map(record => record.slug);
    const { data: dbItems, error: itemError } = await admin.from("menu_items")
      .select("id,slug,image_url").in("slug", slugs);
    if (itemError) throw itemError;
    const itemBySlug = new Map((dbItems || []).map(item => [item.slug, item]));
    const missing = records.filter(record => !itemBySlug.has(record.slug));
    if (missing.length) {
      const newItems = missing.map(record => {
        const category = categoryBySlug.get(record.categorySlug);
        if (!category) throw new Error("Could not restore category " + record.category + " for " + record.name + ".");
        return {
          category_id: category.id, name: record.name, name_ar: record.nameAr, slug: record.slug,
          description: record.description, description_ar: record.descriptionAr, image_url: "",
          base_price: record.price, currency: record.currency, tags: record.tags, allergens: record.allergens,
          sales_count: record.salesCount, is_available: record.available, is_featured: record.featured,
          is_published: false, sort_order: record.sortOrder, source_batch: "moon-menu-pdf-2026-10"
        };
      });
      const { data: restoredItems, error: restoreError } = await admin.from("menu_items")
        .insert(newItems).select("id,slug,image_url");
      if (restoreError) throw restoreError;
      for (const item of restoredItems || []) itemBySlug.set(item.slug, item);
    }

    // Reconcile source category labels without changing their publication state.
    const categoryRecords = [...new Map(records.map(record => [record.categorySlug, record])).values()];
    const categoryErrors = await withConcurrency(categoryRecords, 5, async record => {
      const category = categoryBySlug.get(record.categorySlug);
      if (!category) throw new Error("Could not restore category " + record.category + ".");
      const patch: Record<string, unknown> = {
        name: record.category, sort_order: categoryOrder[record.categorySlug] || record.sortOrder,
        updated_at: new Date().toISOString()
      };
      if (record.categoryAr) patch.name_ar = record.categoryAr;
      const { error } = await admin.from("menu_categories").update(patch).eq("id", category.id);
      if (error) throw new Error(record.category + ": category details could not be repaired — " + error.message);
    });
    if (categoryErrors.length) throw new Error(categoryErrors.slice(0, 10).join(" "));

    // Keep English/Arabic labels and source prices aligned while preserving publication and availability flags.
    const metadataErrors = await withConcurrency(records, 6, async record => {
      const item = itemBySlug.get(record.slug);
      if (!item) throw new Error("Could not restore menu item " + record.name + ".");
      const patch: Record<string, unknown> = {
        category_id: categoryBySlug.get(record.categorySlug)?.id,
        name: record.name, base_price: record.price, currency: record.currency,
        sort_order: record.sortOrder, source_batch: "moon-menu-pdf-2026-10",
        updated_at: new Date().toISOString()
      };
      if (record.nameAr) patch.name_ar = record.nameAr;
      if (record.description) patch.description = record.description;
      if (record.descriptionAr) patch.description_ar = record.descriptionAr;
      const { error } = await admin.from("menu_items").update(patch).eq("id", item.id);
      if (error) throw new Error(record.name + ": menu details could not be repaired — " + error.message);
    });
    if (metadataErrors.length) throw new Error(metadataErrors.slice(0, 10).join(" "));

    // Restore item sizes/scoops from the CSV as well as the 114 main menu records.
    const variantErrors = await withConcurrency(records, 5, async record => {
      const item = itemBySlug.get(record.slug);
      if (!item) throw new Error("Could not restore variants for " + record.name + ".");
      const { error: deleteError } = await admin.from("menu_variants").delete().eq("menu_item_id", item.id);
      if (deleteError) throw new Error(record.name + ": existing variants could not be refreshed — " + deleteError.message);
      if (!record.variants.length) return;
      const variantRows = record.variants.map((variant: {name:string;price:number}, index: number) => ({
        menu_item_id: item.id, name: variant.name, price: variant.price,
        sort_order: index + 1, is_available: true
      }));
      const { error: insertError } = await admin.from("menu_variants").insert(variantRows);
      if (insertError) throw new Error(record.name + ": variants could not be restored — " + insertError.message);
    });
    if (variantErrors.length) throw new Error(variantErrors.slice(0, 10).join(" "));

    const bucket = "moon-media";
    const now = new Date().toISOString();
    const photoErrors = await withConcurrency(records, 5, async record => {
      const item = itemBySlug.get(record.slug);
      if (!item) throw new Error("Menu item " + record.name + " is missing after recovery.");
      const file = filesByName.get(record.imageName)!;
      const path = "menu/items/" + item.id + "/" + record.imageName;
      const { error: uploadError } = await admin.storage.from(bucket).upload(path, file.bytes, {
        contentType: file.mime, cacheControl: "31536000", upsert: true,
      });
      if (uploadError) throw new Error(record.name + ": upload failed — " + uploadError.message);
      const publicUrl = admin.storage.from(bucket).getPublicUrl(path).data.publicUrl;
      const { error: updateError } = await admin.from("menu_items")
        .update({ image_url: publicUrl, updated_at: now }).eq("id", item.id);
      if (updateError) throw new Error(record.name + ": photo uploaded but URL update failed — " + updateError.message);
    });

    const logoUrls: Record<string, string> = {};
    const logoErrors = await withConcurrency(Object.entries(logos), 3, async ([variant, value]) => {
      const filename = variant === "primary" ? "logo-primary.png" : variant === "dark" ? "logo-dark.png" : "favicon.png";
      const path = "brand/" + filename;
      const { error } = await admin.storage.from(bucket).upload(path, value.bytes, { contentType: value.mime, cacheControl: "31536000", upsert: true });
      if (error) throw new Error(variant + " logo upload failed — " + error.message);
      logoUrls[value.key] = admin.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    });

    let brandDraftUpdated = false;
    if (Object.keys(logoUrls).length) {
      const { data: existingDraft, error: draftReadError } = await admin.from("site_settings_drafts")
        .select("config").eq("id", "main").maybeSingle();
      if (draftReadError) throw draftReadError;
      const { data: publicSettings, error: publicReadError } = await admin.from("site_settings_public")
        .select("config").eq("id", "main").maybeSingle();
      if (publicReadError) throw publicReadError;
      const baseConfig = existingDraft?.config || publicSettings?.config || {};
      const nextConfig = { ...baseConfig, ...logoUrls };
      const { error: draftWriteError } = await admin.from("site_settings_drafts").upsert({
        id: "main", config: nextConfig, updated_by: actorId, updated_at: now,
      });
      if (draftWriteError) throw draftWriteError;
      brandDraftUpdated = true;
    }

    await admin.from("audit_logs").insert({
      actor_id: actorId, action: "bulk_import", entity_type: "menu_item", entity_id: "",
      summary: "Attached " + (records.length - photoErrors.length) + " product images from the MOON menu ZIP; " + photoErrors.length + " photo errors.",
    });

    return response({
      success: photoErrors.length === 0 && logoErrors.length === 0,
      products: records.length,
      photosUploaded: records.length - photoErrors.length,
      photoErrors,
      logosUploaded: Object.keys(logoUrls).length,
      logoErrors,
      logoUrls,
      brandDraftUpdated,
      published: false,
      message: "Product images are attached to the existing menu drafts. Nothing was published.",
    });
  } catch (error) {
    console.error("MOON menu package import failed:", error);
    return fail(error instanceof Error ? error.message : "Menu package import failed.", 500);
  }
});