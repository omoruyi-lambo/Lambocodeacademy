import { NextResponse } from "next/server";
import { consumeRateLimit, isDisposableEmail, recordSecurityEvent, verifyTurnstile } from "@/lib/security/abuse";
import { isValidEmail, normalizeEmail } from "@/lib/security/input";

const limits = { register: [5, 3600], login: [15, 900], reset: [5, 3600] };

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const action = String(body?.action || "");
  if (!limits[action]) return NextResponse.json({ error: "Invalid security action." }, { status: 400 });
  const email = normalizeEmail(body?.email);
  if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const [limit, windowSeconds] = limits[action];
  try {
    const [ipLimit, accountLimit] = await Promise.all([
      consumeRateLimit(`${action}:ip:${ip}`, limit, windowSeconds),
      consumeRateLimit(`${action}:email:${email}`, limit, windowSeconds),
    ]);
    if (!ipLimit.allowed || !accountLimit.allowed) {
      await recordSecurityEvent({ action: "rate_limit.exceeded", metadata: { endpoint: action } });
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(Math.max(ipLimit.retryAfter, accountLimit.retryAfter)) } });
    }
    if (!(await verifyTurnstile(body?.turnstileToken, action, ip))) {
      await recordSecurityEvent({ action: "captcha.failed", metadata: { endpoint: action } });
      return NextResponse.json({ error: "Security verification failed. Please try again." }, { status: 403 });
    }
    if (action === "register" && (await isDisposableEmail(email))) {
      await recordSecurityEvent({ action: "registration.disposable_email", metadata: {} });
      return NextResponse.json({ error: "Please use a permanent email address." }, { status: 422 });
    }
    return NextResponse.json({ ok: true, email });
  } catch {
    return NextResponse.json({ error: "Security protection is temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
