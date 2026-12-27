"use client";

import type { ReactNode } from "react";
import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell, type AppShellPage, type Me } from "@slamina-pf/projects-story-book";
import { signOut } from "@/app/actions";
import { LiveEventsProvider } from "@/components/LiveEventsProvider";
import { fileUrl } from "@/lib/files";

const pageOf = (pathname: string): AppShellPage | undefined => {
  if (pathname.startsWith("/shopping")) return "shopping";
  if (pathname.startsWith("/profile")) return "profile";
  if (pathname.startsWith("/devices")) return "devices";
  if (pathname === "/members/new") return "add-member";
  if (pathname.startsWith("/members")) return "members";
  if (pathname.startsWith("/audit")) return "audit";
  return undefined;
};

/** The library's AppShell wired to Next.js: router links, current page, permissions, sign-out, live updates. */
export function AppFrame({ user, children }: { user: Me; children: ReactNode }) {
  const pathname = usePathname();
  const [signingOut, startSignOut] = useTransition();
  return (
    <AppShell
      user={user}
      avatarUrl={fileUrl}
      current={pageOf(pathname)}
      hrefs={{ home: "/profile" }}
      linkAs={Link}
      signingOut={signingOut}
      onSignOut={() => startSignOut(() => signOut())}
    >
      <LiveEventsProvider>{children}</LiveEventsProvider>
    </AppShell>
  );
}
