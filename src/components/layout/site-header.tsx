"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { PWAInstallButton } from "@/components/pwa-install-button";
import { CampusLoopUserButton } from "@/components/auth/campusloop-user-button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/problems", label: "Problems" },
  { href: "/patterns", label: "Patterns" },
  { href: "/companies", label: "Companies" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/online-compiler", label: "Compiler" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface select-none">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2.5 shrink-0 transition-ui hover:opacity-90"
          aria-label="DSALoop home"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/campusloop-icon.svg"
            alt=""
            width={28}
            height={28}
            className="size-7 shrink-0"
            priority
          />
          <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">
            DSA<span className="text-primary">Loop</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-10 items-center px-3.5 py-2 rounded-full text-sm font-medium transition-ui",
                  isActive
                    ? "bg-brand-subtle text-brand-text font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/search"
            aria-label="Search problems, topics, roadmaps"
            title="Search"
            className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-ui"
          >
            <Search className="size-4" />
          </Link>

          <ThemeToggle />

          <div className="hidden sm:block">
            <CampusLoopUserButton variant="header" />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted text-foreground hover:bg-surface-sunken md:hidden transition-ui cursor-pointer"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="container px-0 flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href || pathname?.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-ui",
                    isActive
                      ? "bg-brand-subtle text-brand-text font-semibold"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/search"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-ui"
            >
              <span>Search Problems</span>
              <Search className="size-4" />
            </Link>
            <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
              <CampusLoopUserButton variant="header" />
              <PWAInstallButton variant="footer" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
