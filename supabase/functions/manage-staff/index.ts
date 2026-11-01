import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

const PERMISSIONS = new Set([
  "staff.view","staff.invite","staff.manage",
  "menu.view","menu.edit","menu.availability",
  "offers.edit","branding.edit","content.edit","tour.edit",
  "analytics.view","reviews.moderate","codes.edit",
]);

function parseKeyMap(value: string | undefined): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed as Record<string, string> : {};
  } catch {
    return {};
  }
}
function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function fail(message: string, status = 400) { return response({ error: message }, status); }
function cleanPermissions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((entry) => String(entry)).filter((entry) => PERMISSIONS.has(entry)))];
}
function slugify(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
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
    if (!url || !publishableKey || !serviceKey) return fail("Staff management is not configured on the server.", 503);

    const authorization = req.headers.get("Authorization") || "";
    const bearer = authorization.match(/^Bearer\s+(.+)$/i);
    if (!bearer) return fail("A signed-in MOON session is required.", 401);
    const token = bearer[1];
    const callerClient = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: authData, error: authError } = await callerClient.auth.getUser(token);
    if (authError || !authData.user) return fail("Your session could not be verified. Sign in again.", 401);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const actorId = authData.user.id;
    const { data: actorProfile, error: actorError } = await admin
      .from("profiles").select("id,email,display_name,role,is_active").eq("id", actorId).maybeSingle();
    if (actorError) throw actorError;
    if (!actorProfile || actorProfile.is_active === false) return fail("This account is not authorized for MOON Control.", 403);
    const { data: actorRole, error: actorRoleError } = await admin
      .from("staff_roles").select("slug,label,rank,permissions,is_active").eq("slug", actorProfile.role).maybeSingle();
    if (actorRoleError) throw actorRoleError;
    if (!actorRole || actorRole.is_active !== true) return fail("This staff rank has been disabled. Contact the owner.", 403);

    const actor = {
      ...actorProfile,
      label: actorRole.label,
      rank: Number(actorRole.rank),
      permissions: Array.isArray(actorRole.permissions) ? actorRole.permissions as string[] : [],
    };
    const isOwner = actor.role === "owner";
    const has = (permission: string) => isOwner || actor.permissions.includes("*") || actor.permissions.includes(permission);
    async function record(actionName: string, entityId: string, summary: string) {
      const { error } = await admin.from("audit_logs").insert({
        actor_id: actorId, action: actionName, entity_type: "staff",
        entity_id: entityId, summary: summary.slice(0, 500),
      });
      if (error) console.warn("Staff audit write failed:", error.message);
    }
    async function targetProfile(targetId: string) {
      return await admin.from("profiles").select("id,email,display_name,role,is_active").eq("id", targetId).maybeSingle();
    }
    async function targetRole(slug: string) {
      return await admin.from("staff_roles").select("slug,label,rank,permissions,is_system,is_active").eq("slug", slug).maybeSingle();
    }
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");

    if (action === "touch") {
      const lastSeen = new Date().toISOString();
      const { error } = await admin.from("profiles").update({ last_seen_at: lastSeen }).eq("id", actorId);
      if (error) throw error;
      return response({
        success: true, last_seen_at: lastSeen,
        role: actor.role, role_label: actor.label, rank: actor.rank, permissions: actor.permissions,
      });
    }

    if (action === "list_roles") {
      if (!has("staff.view")) return fail("You do not have permission to view staff ranks.", 403);
      const { data, error } = await admin.from("staff_roles")
        .select("slug,label,rank,permissions,is_system,is_active,created_at,updated_at")
        .order("rank", { ascending: false });
      if (error) throw error;
      return response({ success: true, roles: data || [] });
    }

    if (action === "create_role") {
      if (!isOwner) return fail("Only the owner can create staff ranks.", 403);
      const label = String(body?.label || "").trim().slice(0, 40);
      const slug = slugify(String(body?.slug || label));
      const rank = Number(body?.rank);
      const permissions = cleanPermissions(body?.permissions);
      if (label.length < 2 || !slug || !Number.isInteger(rank) || rank < 10 || rank > 998) {
        return fail("Enter a rank name, valid short ID, and rank between 10 and 998.");
      }
      if (!permissions.length) return fail("Choose at least one permission for the new rank.");
      const { error } = await admin.from("staff_roles").insert({
        slug, label, rank, permissions, is_system: false, is_active: true,
      });
      if (error) return fail(error.message, 409);
      await record("create_role", slug, "Created staff rank " + label);
      return response({ success: true, slug });
    }

    if (action === "update_role_definition") {
      if (!isOwner) return fail("Only the owner can customize staff ranks.", 403);
      const slug = String(body?.slug || "");
      const { data: role, error: roleError } = await targetRole(slug);
      if (roleError) throw roleError;
      if (!role || role.is_system || role.slug === "owner") return fail("Built-in ranks cannot be customized.", 403);
      const label = String(body?.label || "").trim().slice(0, 40);
      const rank = Number(body?.rank);
      const permissions = cleanPermissions(body?.permissions);
      if (label.length < 2 || !Number.isInteger(rank) || rank < 10 || rank > 998) return fail("Enter a valid rank label and order from 10 to 998.");
      if (!permissions.length) return fail("Choose at least one permission.");
      const { error } = await admin.from("staff_roles")
        .update({ label, rank, permissions, updated_at: new Date().toISOString() }).eq("slug", slug);
      if (error) throw error;
      await record("update_role_definition", slug, "Customized staff rank " + label);
      return response({ success: true });
    }

    if (action === "delete_role") {
      if (!isOwner) return fail("Only the owner can remove custom staff ranks.", 403);
      const slug = String(body?.slug || "");
      const { data: role, error: roleError } = await targetRole(slug);
      if (roleError) throw roleError;
      if (!role || role.is_system || role.slug === "owner") return fail("Built-in ranks cannot be deleted.", 403);
      const { count, error: countError } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", slug);
      if (countError) throw countError;
      if ((count || 0) > 0) return fail("This rank is still assigned to team members. Reassign them before deleting it.", 409);
      const { error } = await admin.from("staff_roles").delete().eq("slug", slug);
      if (error) throw error;
      await record("delete_role", slug, "Deleted unused staff rank " + role.label);
      return response({ success: true });
    }

    if (action === "invite") {
      if (!has("staff.invite")) return fail("Your rank cannot invite team members.", 403);
      const email = String(body?.email || "").trim().toLowerCase();
      const displayName = String(body?.display_name || "").trim().slice(0, 80) || "MOON Team";
      const requestedRole = String(body?.role || "worker");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.");
      const { data: rank, error: rankError } = await targetRole(requestedRole);
      if (rankError) throw rankError;
      if (!rank || rank.is_active !== true || requestedRole === "owner" || Number(rank.rank) >= actor.rank) {
        return fail("Choose an active rank lower than your own.");
      }
      const { data: existing, error: existingError } = await admin.from("profiles")
        .select("id").ilike("email", email).maybeSingle();
      if (existingError) throw existingError;
      if (existing) return fail("That email already has a MOON team profile.", 409);
      const inviteRedirectTo = Deno.env.get("MOON_INVITE_REDIRECT_URL") || "https://mooncafehq.vercel.app/moon-control";
      const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
        data: { display_name: displayName, full_name: displayName },
        ...(inviteRedirectTo ? { redirectTo: inviteRedirectTo } : {}),
      });
      if (inviteError) return fail(inviteError.message, 409);
      const invitedUser = invitation.user;
      if (!invitedUser?.id) return fail("Supabase did not return the invited user record.", 502);
      const { error: profileError } = await admin.from("profiles").upsert({
        id: invitedUser.id, email, display_name: displayName, role: requestedRole,
        is_active: true, last_seen_at: null,
      });
      if (profileError) {
        await admin.auth.admin.deleteUser(invitedUser.id);
        throw profileError;
      }
      await record("invite", invitedUser.id, "Invited " + email + " as " + requestedRole);
      return response({ success: true, email, role: requestedRole, status: "invited" });
    }

    if (action === "update_role") {
      if (!isOwner) return fail("Only the owner can assign team ranks.", 403);
      const targetId = String(body?.user_id || "");
      const requestedRole = String(body?.role || "");
      if (!targetId || targetId === actorId || requestedRole === "owner") return fail("The owner account cannot be changed here.");
      const { data: rank, error: rankError } = await targetRole(requestedRole);
      if (rankError) throw rankError;
      if (!rank || rank.is_active !== true || Number(rank.rank) >= actor.rank) return fail("Choose an active non-owner rank.");
      const { data: target, error: targetError } = await targetProfile(targetId);
      if (targetError) throw targetError;
      if (!target || target.role === "owner" || target.is_active === false) return fail("That team member cannot be changed. Restore their access first.", 404);
      const { error } = await admin.from("profiles").update({ role: requestedRole, updated_at: new Date().toISOString() }).eq("id", targetId);
      if (error) throw error;
      await record("update_role", targetId, "Changed " + target.email + " to " + requestedRole);
      return response({ success: true, role: requestedRole });
    }

    if (action === "set_active") {
      if (!has("staff.manage")) return fail("Your rank cannot pause team access.", 403);
      const targetId = String(body?.user_id || "");
      const nextActive = body?.is_active;
      if (!targetId || targetId === actorId || typeof nextActive !== "boolean") return fail("Choose a team member and an access state.");
      const { data: target, error: targetError } = await targetProfile(targetId);
      if (targetError) throw targetError;
      if (!target || target.role === "owner") return fail("The owner account cannot be paused or restored.", 404);
      const { data: rank, error: rankError } = await targetRole(target.role);
      if (rankError) throw rankError;
      if (!rank || Number(rank.rank) >= actor.rank) return fail("You can only pause or restore members below your own rank.", 403);
      if (target.is_active === nextActive) return response({ success: true, is_active: nextActive, unchanged: true });
      const { error } = await admin.from("profiles").update({ is_active: nextActive, updated_at: new Date().toISOString() }).eq("id", targetId);
      if (error) throw error;
      await record(nextActive ? "restore_access" : "pause_access", targetId, (nextActive ? "Restored access for " : "Paused access for ") + target.email);
      return response({ success: true, is_active: nextActive });
    }

    if (action === "set_availability") {
      if (!has("menu.availability")) return fail("Your rank cannot update menu availability.", 403);
      const itemId = String(body?.item_id || "");
      const isAvailable = body?.is_available;
      if (!itemId || typeof isAvailable !== "boolean") return fail("Choose a menu item and availability state.");
      const { data: item, error: itemError } = await admin.from("menu_items")
        .select("id,name,is_published,is_available").eq("id", itemId).maybeSingle();
      if (itemError) throw itemError;
      if (!item || !item.is_published) return fail("Only published menu items can be updated for availability.", 404);
      const { error } = await admin.from("menu_items").update({ is_available: isAvailable, updated_at: new Date().toISOString() }).eq("id", itemId);
      if (error) throw error;
      await record("availability", itemId, (isAvailable ? "Marked available: " : "Marked unavailable: ") + item.name);
      return response({ success: true, is_available: isAvailable });
    }

    return fail("Unknown staff action.", 400);
  } catch (error) {
    console.error("MOON staff function error:", error);
    return fail(error instanceof Error ? error.message : "Staff management failed.", 500);
  }
});
