import { NextResponse } from "next/server";
import { consumeRateLimit, recordSecurityEvent } from "@/lib/security/abuse";

/**
 * POST /api/contact
 *
 * Receives contact form submissions and forwards them to a configured
 * email provider. Currently PREPARED but not fully wired — a real email
 * provider (e.g. Resend, SendGrid, Nodemailer via SMTP) must be configured
 * before this endpoint sends actual emails.
 *
 * Required environment variables (add to .env.local.example when chosen):
 *   CONTACT_EMAIL_TO   — the inbox address that receives enquiries
 *   CONTACT_FROM_EMAIL — the verified sender address on your email provider
 *   EMAIL_PROVIDER_KEY — the API key for your chosen email service
 *
 * Until those are set, the endpoint validates the payload and returns a
 * clear 503 with a setup message rather than silently doing nothing.
 */

function validatePayload({ name, email, subject, message }) {
  const errors = [];
  if (!name?.trim() || name.trim().length < 2)
    errors.push("Name must be at least 2 characters.");
  if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.push("A valid email address is required.");
  if (!subject?.trim() || subject.trim().length < 3)
    errors.push("Subject must be at least 3 characters.");
  if (!message?.trim() || message.trim().length < 10)
    errors.push("Message must be at least 10 characters.");
  return errors;
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    const limit = await consumeRateLimit(`contact:ip:${ip}`, 5, 3600);
    if (!limit.allowed) {
      await recordSecurityEvent({ action: "rate_limit.exceeded", metadata: { endpoint: "contact" } });
      return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
    }
  } catch {
    return NextResponse.json({ error: "This service is temporarily unavailable. Please try again later." }, { status: 503 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { name, email, subject, message } = body ?? {};

  // Validate.
  const errors = validatePayload({ name, email, subject, message });
  if (errors.length) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  // Check whether an email provider has been configured.
  const contactTo = process.env.CONTACT_EMAIL_TO;
  const providerKey = process.env.EMAIL_PROVIDER_KEY;

  if (!contactTo || !providerKey) {
    // Return a clear setup error rather than failing silently.
    return NextResponse.json(
      {
        error:
          "Contact form email provider is not yet configured. " +
          "Set CONTACT_EMAIL_TO and EMAIL_PROVIDER_KEY in .env.local " +
          "and wire up your email provider in app/api/contact/route.js.",
        setup_required: true,
      },
      { status: 503 },
    );
  }

  // ── TODO: wire up your email provider here ───────────────────
  // Example using Resend (https://resend.com):
  //
  // const { Resend } = await import("resend");
  // const resend = new Resend(providerKey);
  // const { error } = await resend.emails.send({
  //   from: process.env.CONTACT_FROM_EMAIL,
  //   to: contactTo,
  //   subject: `[Lambo Code Academy] ${subject.trim()}`,
  //   text: `From: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`,
  // });
  // if (error) {
  //   return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  // }
  //
  // ─────────────────────────────────────────────────────────────

  // Placeholder success (never reached until provider is wired).
  return NextResponse.json({ success: true });
}
