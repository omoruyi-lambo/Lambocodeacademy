"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { StatusMessage } from "@/components/auth/StatusMessage";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const inputCls =
  "h-12 w-full rounded-xl border border-navy/15 bg-white px-4 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30";

function validate({ fullName, email, password, confirmPassword, agreed }) {
  const e = {};
  if (!fullName.trim()) e.fullName = "Full name is required.";
  else if (fullName.trim().length < 2) e.fullName = "Name must be at least 2 characters.";
  if (!email.trim()) e.email = "Email address is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
  if (!password) e.password = "Password is required.";
  else if (password.length < 12) e.password = "Password must be at least 12 characters.";
  if (!confirmPassword) e.confirmPassword = "Please confirm your password.";
  else if (password !== confirmPassword) e.confirmPassword = "Passwords do not match.";
  if (!agreed) e.agreed = "You must agree to the terms to register.";
  return e;
}

export default function RegisterPage() {
  const [fields, setFields] = useState({
    fullName: "", email: "", password: "", confirmPassword: "", agreed: false, turnstileToken: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [isPending, startTransition] = useTransition();

  const set = (key) => (e) =>
    setFields((prev) => ({
      ...prev,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    const errs = validate(fields);
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});

    startTransition(async () => {
      try {
        const guard = await fetch("/api/auth/guard", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "register", email: fields.email, turnstileToken: fields.turnstileToken }) });
        const guardResult = await guard.json();
        setCaptchaReset((value) => value + 1);
        if (!guard.ok) { setStatus({ type: "error", message: guardResult.error || "Security verification failed." }); return; }
        const supabase = createClient();
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
        const { error } = await supabase.auth.signUp({
          email: guardResult.email,
          password: fields.password,
          options: {
            data: { full_name: fields.fullName.trim() },
            emailRedirectTo: `${siteUrl}/auth/callback`,
          },
        });
        if (error) {
          const msg =
            error.message?.toLowerCase().includes("already registered") ||
            error.message?.toLowerCase().includes("user already exists")
              ? "An account with this email already exists. Try signing in instead."
              : error.message;
          setStatus({ type: "error", message: msg });
          return;
        }
        setStatus({
          type: "success",
          message: "Account created! Check your email and click the confirmation link before signing in.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Could not connect to the authentication service. Check your internet connection and try again.",
        });
      }
    });
  }

  const succeeded = status?.type === "success";

  return (
    <AuthSplitLayout
      headline="Start your tech journey today."
      subtext="Practical, affordable courses you can take at your own pace."
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Get started</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink/60">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-orange hover:text-orange-dark">
            Sign in
          </Link>
        </p>

        {succeeded ? (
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

            <FormField id="fullName" label="Full name" error={fieldErrors.fullName} required>
              <input
                id="fullName" type="text" autoComplete="name"
                value={fields.fullName} onChange={set("fullName")}
                placeholder="Ada Okafor" className={inputCls}
              />
            </FormField>

            <FormField id="email" label="Email address" error={fieldErrors.email} required>
              <input
                id="email" type="email" autoComplete="email"
                value={fields.email} onChange={set("email")}
                placeholder="ada@example.com" className={inputCls}
              />
            </FormField>

            <FormField id="password" label="Password" error={fieldErrors.password} required>
              <PasswordInput
                id="password" autoComplete="new-password"
                value={fields.password} onChange={set("password")}
                placeholder="At least 12 characters"
              />
            </FormField>

            <TurnstileWidget action="register" resetKey={captchaReset} onToken={(token) => setFields((prev) => ({ ...prev, turnstileToken: token }))} />

            <FormField id="confirmPassword" label="Confirm password" error={fieldErrors.confirmPassword} required>
              <PasswordInput
                id="confirmPassword" autoComplete="new-password"
                value={fields.confirmPassword} onChange={set("confirmPassword")}
                placeholder="Repeat your password"
              />
            </FormField>

            <div className="flex flex-col gap-1">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox" checked={fields.agreed} onChange={set("agreed")}
                  className="mt-0.5 h-4 w-4 rounded border-navy/20 accent-orange"
                />
                <span className="text-sm text-ink/70">
                  I agree to the{" "}
                  <Link href="/terms" className="font-medium text-orange hover:text-orange-dark">Terms of Service</Link>
                  {" "}and{" "}
                  <Link href="/privacy-policy" className="font-medium text-orange hover:text-orange-dark">Privacy Policy</Link>.
                </span>
              </label>
              {fieldErrors.agreed && (
                <p role="alert" className="text-xs text-red-600">{fieldErrors.agreed}</p>
              )}
            </div>

            <button
              type="submit" disabled={isPending}
              className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Creating account…</> : "Create account"}
            </button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}
