import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export function AuthSplitLayout({ headline, subtext, children }) {
  return (
    <div className="min-h-dvh bg-[#f7f8fa] lg:grid lg:grid-cols-[minmax(420px,0.9fr)_1.1fr]">
      <aside className="relative hidden min-h-dvh overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <video className="absolute inset-0 h-full w-full object-cover opacity-25" autoPlay muted loop playsInline poster="/Lambo-Code-Academy-Logo.png" aria-hidden="true"><source src="/hero.mp4" type="video/mp4" /></video>
        <div className="absolute inset-0 bg-navy/85" />
        <div className="relative z-10 flex items-center justify-between"><Link href="/" aria-label="Lambo Code Academy home"><Logo variant="light" size="md" /></Link><Link href="/" className="inline-flex items-center gap-1 text-xs text-white/55 transition-colors hover:text-white">Back to site <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
        <div className="relative z-10 max-w-md py-16"><p className="text-sm font-semibold uppercase tracking-[0.22em] text-orange">Lambo Code Academy</p><h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight xl:text-6xl">{headline}</h2>{subtext && <p className="mt-6 max-w-sm text-base leading-7 text-white/65">{subtext}</p>}<div className="mt-10 space-y-3 text-sm text-white/75"><p className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-orange" />Practical digital skills</p><p className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-orange" />Learn at your own pace</p><p className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-orange" />Built for the next generation</p></div></div>
        <p className="relative z-10 text-xs text-white/35">Learn. Create. Build. Grow.</p>
      </aside>
      <main className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between border-b border-navy/10 bg-white px-5 py-4 lg:hidden"><Link href="/" aria-label="Lambo Code Academy home"><Logo size="sm" /></Link><Link href="/" className="text-xs font-medium text-ink/55">Back to site</Link></div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10 lg:px-16 xl:px-24"><div className="w-full max-w-lg rounded-2xl border border-navy/10 bg-white p-6 shadow-[0_18px_60px_rgba(29,43,60,0.07)] sm:p-10">{children}</div></div>
      </main>
    </div>
  );
}
