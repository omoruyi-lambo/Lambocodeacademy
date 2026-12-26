import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeEmail } from "@/lib/security/input";

export async function verifyTurnstile(token, action, remoteip) {
  const secret = process.env.TURNSTILE_SECRET || process.env.TURNSTILE_SECRET_KEY;
  const hostnames = new Set(String(process.env.TURNSTILE_HOSTNAMES || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean));
  if (!secret || !token || token.length > 2048 || !action || hostnames.size === 0) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, action, ...(remoteip ? { remoteip } : {}) }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    const result = await response.json();
    return response.ok && result.success === true && result.action === action && hostnames.has(String(result.hostname || "").toLowerCase());
  } catch {
    return false;
  }
}

export async function consumeRateLimit(key, limit, windowSeconds) {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("consume_rate_limit", {
    p_key: String(key).slice(0, 300),
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error || !data?.[0]) return { allowed: false, retryAfter: windowSeconds };
  return { allowed: Boolean(data[0].allowed), retryAfter: Number(data[0].retry_after_seconds) || windowSeconds };
}

export async function isDisposableEmail(email) {
  const domain = normalizeEmail(email).split("@")[1];
  if (!domain) return false;
  const admin = createAdminClient();
  const { data, error } = await admin.from("disposable_email_domains").select("domain").eq("domain", domain).maybeSingle();
  if (error) throw new Error("Disposable-domain protection is not configured.");
  return Boolean(data);
}

export async function recordSecurityEvent({ action, entityId = null, metadata = {} }) {
  try {
    const admin = createAdminClient();
    await admin.from("security_audit_logs").insert({ action, entity_id: entityId, metadata });
  } catch {
    // Audit logging must never disclose details or turn a user-facing response into a 500.
  }
}
