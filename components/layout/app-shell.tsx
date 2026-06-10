"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, LogOut, Package, Plus, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { translations, type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

const navItems = [
  { href: "/dashboard", labelKey: "dashboard", icon: BarChart3 },
  { href: "/orders", labelKey: "orders", icon: Package },
  { href: "/orders?new=1", labelKey: "newOrder", icon: Plus, adminOnly: true },
  { href: "/agents", labelKey: "agents", icon: Users, adminOnly: true }
] satisfies Array<{
  href: string;
  labelKey: TranslationKey;
  icon: typeof BarChart3;
  adminOnly?: boolean;
}>;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAppStore();
  const t = translations;
  const items = navItems.filter((item) => !item.adminOnly || user?.role === "admin");

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed left-0 top-0 z-30 hidden h-screen w-72 border-r bg-card/95 px-4 py-5 shadow-sm backdrop-blur lg:block"
        )}
      >
        <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Truck className="h-6 w-6" />
          </span>
          <span>
            <span className="block text-lg font-bold">TrackSystem</span>
            <span className="text-xs text-muted-foreground">Shipping SaaS</span>
          </span>
        </Link>
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                  active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {t[item.labelKey]}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div>
              <p className="text-xs text-muted-foreground">
                {t.hello}, {user?.name || t.guest}
              </p>
              <h1 className="text-lg font-semibold">{t.appTitle}</h1>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
              >
                <LogOut className="h-4 w-4" />
                {t.logout}
              </Button>
            </div>
          </div>
          <nav className="flex gap-2 overflow-x-auto border-t px-4 py-2 lg:hidden">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground",
                    pathname === item.href && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {t[item.labelKey]}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
