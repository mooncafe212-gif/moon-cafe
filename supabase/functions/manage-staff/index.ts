import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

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

function fail(message: string, status = 400) {
  return response({ error: message }, status);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return fail("Method not allowed.", 405);

  try {
    const url = Deno.env.get("SUPABASE_URL") || "";
    const publishableMap = parseKeyMap(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"));
    const secretMap = parseKeyMap(Deno.env.get("SUPABASE_SECRET_KEYS"));
    const publishableKey =
      Deno.env.get("SUPABASE_ANON_KEY") ||
      publishableMap.default ||
      Object.values(publishableMap)[0] ||
      "";
    const serviceKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
      secretMap.default ||
      Object.values(secretMap)[0] ||
      "";
    if (!url || !publishableKey || !serviceKey) {
      return fail("Staff management is not configured on the server.", 503);
    }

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

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const actorId = authData.user.id;
    const { data: actor, error: actorError } = await admin
      .from("profiles")
      .select("id,email,display_name,role,is_active")
      .eq("id", actorId)
      .maybeSingle();
    if (actorError) throw actorError;
    if (!actor || actor.is_active === false || !["owner", "manager", "worker"].includes(actor.role)) {
      return fail("This account is not authorized for MOON Control.", 403);
    }

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");

    async function record(actionName: string, entityId: string, summary: string) {
      const { error } = await admin.from("audit_logs").insert({
        actor_id: actorId,
        action: actionName,
        entity_type: "staff",
        entity_id: entityId,
        summary: summary.slice(0, 500),
      });
      if (error) console.warn("Staff audit write failed:", error.message);
    }

    if (action === "touch") {
      const lastSeen = new Date().toISOString();
      const { error } = await admin.from("profiles")
        .update({ last_seen_at: lastSeen })
        .eq("id", actorId);
      if (error) throw error;
      return response({ success: true, last_seen_at: lastSeen, role: actor.role });
    }

    if (action === "invite") {
      if (!["owner", "manager"].includes(actor.role)) return fail("Only an owner or manager can invite team members.", 403);
      const email = String(body?.email || "").trim().toLowerCase();
      const displayName = String(body?.display_name || "").trim().slice(0, 80) || "MOON Team";
      const requestedRole = String(body?.role || "worker");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.");
      if (!["manager", "worker"].includes(requestedRole)) return fail("The owner role cannot be assigned through invitations.");
      if (actor.role === "manager" && requestedRole !== "worker") {
        return fail("Managers can invite workers only.", 403);
      }

      const { data: existing, error: existingError } = await admin
        .from("profiles")
        .select("id")
        .ilike("email", email)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing) return fail("That email already has a MOON team profile.", 409);

      const inviteRedirectTo = Deno.env.get("MOON_INVITE_REDIRECT_URL") || "https://moon-cafe-ten.vercel.app/moon-control";
      const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
        data: { display_name: displayName, full_name: displayName },
        ...(inviteRedirectTo ? { redirectTo: inviteRedirectTo } : {}),
      });
      if (inviteError) return fail(inviteError.message, 409);
      const invitedUser = invitation.user;
      if (!invitedUser?.id) return fail("Supabase did not return the invited user record.", 502);

      const { error: profileError } = await admin.from("profiles").upsert({
        id: invitedUser.id,
        email,
        display_name: displayName,
        role: requestedRole,
        is_active: true,
        last_seen_at: null,
      });
      if (profileError) {
        await admin.auth.admin.deleteUser(invitedUser.id);
        throw profileError;
      }

      await record("invite", invitedUser.id, "Invited " + email + " as " + requestedRole);
      return response({ success: true, email, role: requestedRole, status: "invited" });
    }

    if (action === "update_role") {
      if (actor.role !== "owner") return fail("Only the owner can change team ranks.", 403);
      const targetId = String(body?.user_id || "");
      const requestedRole = String(body?.role || "");
      if (!targetId || targetId === actorId) return fail("The owner account cannot be changed here.");
      if (!["manager", "worker"].includes(requestedRole)) return fail("The owner rank is reserved and cannot be assigned.");
      const { data: target, error: targetError } = await admin
        .from("profiles")
        .select("id,email,role,is_active")
        .eq("id", targetId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target || target.role === "owner" || target.is_active === false) return fail("That team member cannot be changed. Restore their access first.", 404);
      const { error } = await admin.from("profiles")
        .update({ role: requestedRole, updated_at: new Date().toISOString() })
        .eq("id", targetId);
      if (error) throw error;
      await record("update_role", targetId, "Changed " + target.email + " to " + requestedRole);
      return response({ success: true, role: requestedRole });
    }

    if (action === "set_active" || action === "remove") {
      if (!["owner", "manager"].includes(actor.role)) return fail("Only an owner or manager can pause team access.", 403);
      const targetId = String(body?.user_id || "");
      const nextActive = action === "remove" ? false : body?.is_active;
      if (!targetId || targetId === actorId || typeof nextActive !== "boolean") {
        return fail("Choose a team member and an access state.");
      }
      const { data: target, error: targetError } = await admin
        .from("profiles")
        .select("id,email,role,is_active")
        .eq("id", targetId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target || target.role === "owner") return fail("The owner account cannot be paused or restored.", 404);
      if (actor.role === "manager" && target.role !== "worker") {
        return fail("Managers can pause or restore workers only.", 403);
      }
      if (target.is_active === nextActive) {
        return response({ success: true, is_active: nextActive, unchanged: true });
      }
      const { error } = await admin.from("profiles")
        .update({ is_active: nextActive, updated_at: new Date().toISOString() })
        .eq("id", targetId);
      if (error) throw error;
      await record(nextActive ? "restore_access" : "pause_access", targetId,
        (nextActive ? "Restored access for " : "Paused access for ") + target.email);
      return response({ success: true, is_active: nextActive });
    }

    if (action === "set_availability") {
      const itemId = String(body?.item_id || "");
      const isAvailable = body?.is_available;
      if (!itemId || typeof isAvailable !== "boolean") return fail("Choose a menu item and availability state.");
      const { data: item, error: itemError } = await admin
        .from("menu_items")
        .select("id,name,is_published,is_available")
        .eq("id", itemId)
        .maybeSingle();
      if (itemError) throw itemError;
      if (!item || !item.is_published) return fail("Workers can update availability for published menu items only.", 404);
      const { error } = await admin.from("menu_items")
        .update({ is_available: isAvailable, updated_at: new Date().toISOString() })
        .eq("id", itemId);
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
