"use client";

import { useState, useTransition, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { validateRedirect } from "@/lib/auth/validate-redirect";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { StatusMessage } from "@/components/auth/StatusMessage";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

/* ── Input shared style ─────────────────────────────────────── */
const inputCls =
  "h-12 w-full rounded-xl border border-navy/15 bg-white px-4 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30";

/* ── Form ───────────────────────────────────────────────────── */
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");

  const [fields, setFields] = useState({ email: "", password: "", turnstileToken: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [isPending, startTransition] = useTransition();

  const set = (key) => (e) =>
    setFields((prev) => ({ ...prev, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (!fields.email.trim()) e.email = "Email address is required.";
    if (!fields.password) e.password = "Password is required.";
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});

    startTransition(async () => {
      try {
        const guard = await fetch("/api/auth/guard", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "login", email: fields.email, turnstileToken: fields.turnstileToken }) });
        const guardResult = await guard.json();
        setCaptchaReset((value) => value + 1);
        if (!guard.ok) { setStatus({ type: "error", message: guardResult.error || "Security verification failed." }); return; }
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email: guardResult.email,
          password: fields.password,
        });
        if (error) {
          setStatus({
            type: "error",
            message: "Invalid email or password. Please check your details and try again.",
          });
          return;
        }
        const destination = validateRedirect(rawRedirect);
        router.push(destination);
        router.refresh();
      } catch {
        setStatus({
          type: "error",
          message: "Could not connect to the authentication service. Try again shortly.",
        });
      }
    });
  }

  return (
    <AuthSplitLayout
      headline="Welcome back. Keep building."
      subtext="Sign in to continue your learning journey."
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Welcome back</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Sign in to your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink/60">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-orange hover:text-orange-dark">
            Create one free
          </Link>
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
          <StatusMessage type={status?.type} message={status?.message} />

          <FormField id="email" label="Email address" error={fieldErrors.email} required>
            <input
              id="email" type="email" autoComplete="email"
              value={fields.email} onChange={set("email")}
              placeholder="ada@example.com" className={inputCls}
            />
          </FormField>

          <TurnstileWidget action="login" resetKey={captchaReset} onToken={(token) => setFields((prev) => ({ ...prev, turnstileToken: token }))} />

          <FormField id="password" label="Password" error={fieldErrors.password} required>
            <PasswordInput
              id="password" autoComplete="current-password"
              value={fields.password} onChange={set("password")}
              placeholder="Your password"
            />
            <div className="text-right">
              <Link href="/forgot-password" className="text-xs font-medium text-orange hover:text-orange-dark">
                Forgot password?
              </Link>
            </div>
          </FormField>

          <button
            type="submit" disabled={isPending}
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none"
          >
            {isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Signing in…</> : "Sign in"}
          </button>
        </form>
      </div>
    </AuthSplitLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
