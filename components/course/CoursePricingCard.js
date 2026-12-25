"use client";

import { useState } from "react";
import { ShieldCheck, Video, BookOpen, Clock } from "lucide-react";
import { EnrollButton } from "@/components/course/EnrollButton";
import { formatCurrency } from "@/lib/utils/format";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

const includes = [
  { icon: Video, text: "Recorded video lessons" },
  { icon: BookOpen, text: "Supporting learning materials" },
  { icon: Clock, text: "Learn at your own pace" },
  { icon: ShieldCheck, text: "Secure payment via Flutterwave" },
];

function CurrencyToggle({ value, onChange }) {
  return (
    <div
      className="inline-flex rounded-lg border border-navy/15 bg-surface p-1"
      role="group"
      aria-label="Display price in"
    >
      {siteConfig.currencies.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-pressed={value === c}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            value === c
              ? "bg-navy text-white"
              : "text-navy/60 hover:text-navy",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export function CoursePricingCard({ price, slug }) {
  const [currency, setCurrency] = useState(siteConfig.defaultCurrency);
  const amount = price?.[currency];

  return (
    <div className="sticky top-20 rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          {amount != null ? (
            <span className="text-3xl font-bold text-navy">
              {formatCurrency(amount, currency)}
            </span>
          ) : (
            <span className="text-sm text-ink/50">Pricing coming soon</span>
          )}
        </div>
        <CurrencyToggle value={currency} onChange={setCurrency} />
      </div>

      <EnrollButton
        slug={slug}
        label="Enroll now"
        className="mt-5 w-full"
      />

      <p className="mt-3 text-center text-xs text-ink/50">
        Access granted only after payment is verified.
      </p>

      <ul className="mt-6 space-y-3 border-t border-navy/8 pt-5">
        {includes.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm text-ink/70">
            <Icon className="h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
