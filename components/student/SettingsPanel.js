"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function SettingsPanel() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState(null);
  async function updatePassword(event) {
    event.preventDefault();
    if (password.length < 12 || password !== confirm) return setMessage("Passwords must match and contain at least 12 characters.");
    const { error } = await createClient().auth.updateUser({ password });
    setMessage(error ? "Could not update password. Please try again." : "Password updated successfully.");
    if (!error) { setPassword(""); setConfirm(""); }
  }
  async function signOutAll() {
    const { error } = await createClient().auth.signOut({ scope: "global" });
    setMessage(error ? "Could not sign out all sessions." : "Signed out of all sessions.");
  }
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Account security</p><h1 className="mt-2 text-3xl font-bold text-navy">Settings</h1><p className="mt-2 text-sm text-ink/60">Manage your password and active sessions.</p>{message && <p className="mt-5 rounded-lg bg-surface px-4 py-3 text-sm text-ink/70">{message}</p>}<div className="mt-8 grid gap-6 lg:grid-cols-2"><form onSubmit={updatePassword} className="rounded-xl border border-navy/10 bg-white p-6"><h2 className="font-semibold text-navy">Change password</h2><label className="mt-5 block text-sm font-medium text-navy">New password<input required minLength={12} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-navy/15 px-3 font-normal" /></label><label className="mt-4 block text-sm font-medium text-navy">Confirm password<input required minLength={12} type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-navy/15 px-3 font-normal" /></label><Button type="submit" variant="accent" className="mt-5">Update password</Button></form><div className="rounded-xl border border-navy/10 bg-white p-6"><h2 className="font-semibold text-navy">Security</h2><p className="mt-3 text-sm leading-6 text-ink/60">Sign out of every active session on your account if you think your credentials may have been exposed.</p><Button onClick={signOutAll} variant="outline" className="mt-5">Sign out all sessions</Button></div></div></div>;
}
