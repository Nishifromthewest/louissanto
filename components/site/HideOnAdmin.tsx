"use client";

import { usePathname } from "next/navigation";

/** Hides the shop header, footer and bag on /admin, which has its own plain chrome. */
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return <>{children}</>;
}
