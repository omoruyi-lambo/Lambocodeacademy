"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export function CheckoutButton({ slug }) { const [error, setError] = useState(""); const [loading, setLoading] = useState(false); async function start() { setLoading(true); setError(""); try { const response = await fetch("/api/payments/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }) }); const result = await response.json(); if (!response.ok) { setError(result.error || "Could not start checkout."); return; } window.location.assign(result.link); } catch { setError("Could not connect to checkout. Please try again."); } finally { setLoading(false); } } return <div><button onClick={start} disabled={loading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange px-6 text-sm font-semibold text-white hover:bg-orange-dark disabled:pointer-events-none disabled:opacity-60">{loading && <Loader2 className="h-4 w-4 animate-spin" />}{loading ? "Opening secure checkout…" : "Proceed to payment"}</button>{error && <p className="mt-3 text-sm text-red-600">{error}</p>}</div>; }
