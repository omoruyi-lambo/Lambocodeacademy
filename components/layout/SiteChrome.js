"use client";

import { usePathname } from "next/navigation";

function isWorkspaceRoute(pathname) {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

export function SiteChrome({ children, header, footer }) {
  const pathname = usePathname();

  if (isWorkspaceRoute(pathname)) {
    return <main className="min-h-dvh">{children}</main>;
  }

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
