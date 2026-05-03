"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, BookUser, Film, Home, LogOut, Settings2, Shield, Star, Users, Wallet } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

type DashboardRole = "user" | "admin" | "manager";

const navigationByRole: Record<DashboardRole, Array<{ href: string; label: string; icon: ComponentType<{ className?: string }> }>> = {
  user: [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/watchlist", label: "Watchlist", icon: Film },
    { href: "/dashboard/profile", label: "Profile", icon: BookUser },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: Home },
    { href: "/admin/media", label: "Manage Media", icon: Film },
    { href: "/admin/reviews", label: "Review Queue", icon: Star },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/settings", label: "Ops Notes", icon: Settings2 },
  ],
  manager: [
    { href: "/manager", label: "Overview", icon: Home },
    { href: "/manager/insights", label: "Insights", icon: BarChart3 },
    { href: "/dashboard/reviews", label: "Community Pulse", icon: Star },
    { href: "/dashboard/profile", label: "Profile", icon: BookUser },
  ],
};

function isActiveLink(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({
  role,
  title,
  children,
}: {
  role: DashboardRole;
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  const links = navigationByRole[role];

  return (
    <div className="shell-container py-6">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="surface-card h-fit p-4 lg:sticky lg:top-24">
          <div className="rounded-[1.75rem] bg-muted/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {role} workspace
            </p>
            <h2 className="mt-2 text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Role-aware tools for discovery, moderation, and operations.
            </p>
          </div>

          <nav className="mt-4 space-y-2">
            {links.map((link) => {
              const Icon = link.icon;
              const active = isActiveLink(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-border/70 px-4 py-2 text-sm">
              <Shield className="h-4 w-4 text-primary" />
              Public site
            </Link>
            <Link href="/pricing" className="inline-flex items-center gap-2 rounded-full border border-border/70 px-4 py-2 text-sm">
              <Wallet className="h-4 w-4 text-primary" />
              Billing
            </Link>
          </div>
        </aside>

        <div className="space-y-6">
          <header className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Dashboard navigation and profile controls</p>
              <h1 className="text-3xl font-bold">{title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ThemeToggle />
              <div className="flex min-w-0 items-center gap-3 rounded-full border border-border/70 bg-card px-3 py-2">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={session?.user?.image || ""} />
                  <AvatarFallback>{session?.user?.name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 hidden sm:block">
                  <p className="truncate text-sm font-semibold">{session?.user?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{session?.user?.email}</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-full" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
