"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { FormField } from "@/components/auth/FormField";
import { StatusMessage } from "@/components/auth/StatusMessage";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=900&q=80";

const inputCls =
  "h-11 w-full rounded-lg border border-navy/15 bg-white px-3 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [emailError, setEmailError] = useState("");
  const [status, setStatus] = useState(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    setEmailError("");

    if (!email.trim()) { setEmailError("Email address is required."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    startTransition(async () => {
      try {
        const guard = await fetch("/api/auth/guard", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "reset", email, turnstileToken }) });
        const guardResult = await guard.json();
        setCaptchaReset((value) => value + 1);
        if (!guard.ok) { setStatus({ type: "error", message: guardResult.error || "Security verification failed." }); return; }
        const supabase = createClient();
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
        // Always called regardless of whether the email exists — prevents enumeration.
        await supabase.auth.resetPasswordForEmail(guardResult.email, {
          redirectTo: `${siteUrl}/auth/callback?next=/update-password`,
        });
        setStatus({
          type: "success",
          message:
            "If an account with that email exists, you will receive a password reset link shortly. Check your inbox and spam folder.",
        });
      } catch {
        setStatus({ type: "error", message: "Something went wrong. Please try again shortly." });
      }
    });
  }

  return (
    <AuthSplitLayout
      headline="Regain access to your account."
      subtext="We'll send a reset link to your email address."
      image={HERO_IMAGE}
      imageAlt="A person focused on a laptop screen in a calm study space"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-ink/60">
          Remembered your password?{" "}
          <Link href="/login" className="font-medium text-orange hover:text-orange-dark">
            Back to sign in
          </Link>
        </p>

        {status?.type === "success" ? (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-8 text-center">
            <Mail className="h-10 w-10 text-green-600" aria-hidden="true" />
            <p className="font-semibold text-green-800">Check your inbox</p>
            <p className="text-sm text-green-700">{status.message}</p>
            <Link href="/login" className="mt-1 text-sm font-medium text-orange hover:text-orange-dark">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <StatusMessage type={status?.type} message={status?.message} />

            <FormField id="email" label="Email address" error={emailError} required>
              <input
                id="email" type="email" autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="ada@example.com" className={inputCls}
              />
            </FormField>

            <TurnstileWidget action="reset" resetKey={captchaReset} onToken={setTurnstileToken} />

            <button
              type="submit" disabled={isPending}
              className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Sending…</> : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}
