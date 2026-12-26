"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { StatusMessage } from "@/components/auth/StatusMessage";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [fields, setFields] = useState({ password: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isPending, startTransition] = useTransition();

  const set = (key) => (e) =>
    setFields((prev) => ({ ...prev, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (!fields.password) e.password = "New password is required.";
    else if (fields.password.length < 12)
      e.password = "Password must be at least 12 characters.";
    if (!fields.confirmPassword)
      e.confirmPassword = "Please confirm your new password.";
    else if (fields.password !== fields.confirmPassword)
      e.confirmPassword = "Passwords do not match.";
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
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({
          password: fields.password,
        });
        if (error) {
          setStatus({ type: "error", message: error.message });
          return;
        }
        setStatus({
          type: "success",
          message: "Password updated successfully. Redirecting to your dashboard…",
        });
        setTimeout(() => router.push("/dashboard"), 2000);
      } catch {
        setStatus({ type: "error", message: "Something went wrong. Please try again." });
      }
    });
  }

  return (
    <AuthSplitLayout
      headline="Secure your account with a new password."
      subtext="Choose something strong and memorable."
      image={HERO_IMAGE}
      imageAlt="A developer working at a laptop in a focused environment"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Set a new password
        </h1>
        <p className="mt-2 text-sm text-ink/60">
          Changed your mind?{" "}
          <Link href="/login" className="font-medium text-orange hover:text-orange-dark">
            Back to sign in
          </Link>
        </p>

        {status?.type === "success" ? (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-8 text-center">
            <CheckCircle2 className="h-10 w-10 text-green-600" aria-hidden="true" />
            <p className="font-semibold text-green-800">Password updated</p>
            <p className="text-sm text-green-700">{status.message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <StatusMessage type={status?.type} message={status?.message} />

            <FormField
              id="password"
              label="New password"
              error={fieldErrors.password}
              required
            >
              <PasswordInput
                id="password"
                autoComplete="new-password"
                value={fields.password}
                onChange={set("password")}
                placeholder="At least 8 characters"
              />
            </FormField>

            <FormField
              id="confirmPassword"
              label="Confirm new password"
              error={fieldErrors.confirmPassword}
              required
            >
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                value={fields.confirmPassword}
                onChange={set("confirmPassword")}
                placeholder="Repeat your new password"
              />
            </FormField>

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Updating…</>
              ) : (
                "Update password"
              )}
            </button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}
