"use client";

import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/form";
import { ThemeToggle } from "@/components/theme-toggle";
import { authClient } from "@/lib/auth-client";

const links = [
  ["Overview", "/admin"], ["Inquiries", "/admin/inquiries"], ["Projects", "/admin/projects"], ["Tools", "/admin/skills"],
  ["Experience", "/admin/experience"], ["Education", "/admin/education"], ["Certifications", "/admin/certificates"], ["Services", "/admin/services"], ["Settings", "/admin/settings"],
];

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await authClient.signOut();
    // A full load clears everything the browser still holds from the dashboard.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/sign-in");
  }

  return (
    <div className="border-line max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:flex-col lg:border-r">
      <div className="flex items-center justify-between gap-2 px-4 pt-3 lg:pt-5">
        <Link href="/admin" className="title-3 no-underline">Dashboard</Link>
        <ThemeToggle />
      </div>
      <nav aria-label="Dashboard" className="overflow-x-auto px-1 py-2 lg:flex-1 lg:py-4">
        <ul className="flex lg:grid">
          {links.map(([label, href]) => {
            const active = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <li key={href}>
                <Link href={href} className="dp-navlink control whitespace-nowrap" aria-current={active ? "page" : undefined}>
                  {label}{label === "Inquiries" && unread ? <span className="label ml-2 rounded-md bg-accent px-1.5 text-(--on-accent)" aria-label={`${unread} new`}>{unread}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex gap-1 px-1 pb-2 lg:grid lg:justify-items-start lg:pb-5">
        <a href="/" target="_blank" className="dp-button dp-button--quiet control"><ExternalLink size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />View site</a>
        <Button variant="quiet" busy={busy} onClick={signOut}><LogOut size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />Sign out</Button>
      </div>
    </div>
  );
}
