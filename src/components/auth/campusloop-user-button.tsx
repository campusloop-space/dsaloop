"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import {
  GraduationCap,
  LogOut,
  User,
  ExternalLink,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CampusLoopUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  studentVerified?: boolean;
  college?: string | null;
}

export function CampusLoopUserButton({
  variant = "header",
}: {
  variant?: "header" | "workspace" | "compact";
}) {
  const [user, setUser] = useState<CampusLoopUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fetch session on client
  useEffect(() => {
    let mounted = true;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const session = await res.json();
          if (mounted && session?.user) {
            setUser(session.user);
          }
        }
      } catch {
        // Not authenticated or network error
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSession();

    // Close menu when clicking outside
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      mounted = false;
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSignIn = () => {
    // Direct POST to CampusLoop OIDC sign-in
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/api/auth/signin/campusloop";
    document.body.appendChild(form);
    form.submit();
  };

  const handleSignOut = async () => {
    try {
      // Fetch CSRF token for Auth.js signOut
      const csrfRes = await fetch("/api/auth/csrf");
      const { csrfToken } = await csrfRes.json().catch(() => ({ csrfToken: "" }));

      await fetch("/api/auth/signout", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ csrfToken }),
      });
      setUser(null);
      setMenuOpen(false);
      window.location.reload();
    } catch {
      window.location.href = "/api/auth/signout";
    }
  };

  if (loading) {
    return (
      <div className="h-9 w-24 rounded-full bg-muted border border-border" />
    );
  }

  // Logged Out: Show official "Continue with CampusLoop" button
  if (!user) {
    return (
      <button
        type="button"
        onClick={handleSignIn}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-semibold transition-ui press-scale cursor-pointer border border-border bg-card hover:bg-muted text-foreground",
          variant === "compact"
            ? "h-8 px-2.5 text-xs"
            : variant === "workspace"
            ? "h-8 px-3 text-xs"
            : "h-9 px-3.5 text-xs"
        )}
        title="Sign in with verified student account on CampusLoop"
      >
        <Image
          src="https://campusloop.space/oauth/icon.svg"
          alt="CampusLoop"
          width={14}
          height={14}
          className="size-3.5 shrink-0"
          unoptimized
        />
        <span className="font-semibold whitespace-nowrap">
          {variant === "header" ? "Sign In" : "CampusLoop"}
        </span>
      </button>
    );
  }

  // Logged In: Show user avatar, student verification, and dropdown menu
  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full transition-ui border border-border bg-card hover:bg-muted cursor-pointer",
          variant === "compact" ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-xs"
        )}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name || "User"}
            width={20}
            height={20}
            className="size-5 rounded-full object-cover border border-border"
            unoptimized
          />
        ) : (
          <div className="size-5 rounded-full bg-brand-subtle text-brand-text font-bold flex items-center justify-center text-[10px]">
            {user.name ? user.name[0].toUpperCase() : <User className="size-3" />}
          </div>
        )}

        <span className="font-semibold text-foreground max-w-[100px] truncate hidden sm:inline">
          {user.name || "Student"}
        </span>

        {user.studentVerified && (
          <span
            className="inline-flex items-center text-success-text"
            title="Verified College Student via CampusLoop"
          >
            <CheckCircle2 className="size-3.5" />
          </span>
        )}

        <ChevronDown className="size-3.5 text-muted-foreground ml-0.5" />
      </button>

      {/* Profile Dropdown Menu */}
      {menuOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface-raised p-3 shadow-lg z-50 text-xs">
          {/* User Info Header */}
          <div className="flex items-start gap-2.5 pb-3 border-b border-border">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name || "User"}
                width={36}
                height={36}
                className="size-9 rounded-full object-cover border border-border"
                unoptimized
              />
            ) : (
              <div className="size-9 rounded-full bg-brand-subtle text-brand-text font-bold flex items-center justify-center text-sm">
                {user.name ? user.name[0].toUpperCase() : <User className="size-4" />}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-bold text-foreground text-sm truncate">
                  {user.name || "CampusLoop User"}
                </span>
                {user.studentVerified && (
                  <span
                    className="shrink-0 text-success-text"
                    title="Verified Student"
                  >
                    <CheckCircle2 className="size-3.5" />
                  </span>
                )}
              </div>
              {user.email && (
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              )}
              {user.college && (
                <div className="flex items-center gap-1 mt-1 text-xs text-brand-text font-medium">
                  <GraduationCap className="size-3 shrink-0" />
                  <span className="truncate">{user.college}</span>
                </div>
              )}
            </div>
          </div>

          {/* Student Status Badge */}
          <div className="my-2.5 p-2.5 rounded-xl bg-muted text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Student Status</span>
              {user.studentVerified ? (
                <span className="font-semibold text-success-text flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" />
                  Verified
                </span>
              ) : (
                <span className="font-semibold text-warning-text">
                  Unverified
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-1">
            <a
              href="https://campusloop.space/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-2.5 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-ui"
            >
              <span>CampusLoop Network</span>
              <ExternalLink className="size-3.5 text-muted-foreground" />
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-danger-text hover:bg-danger-subtle transition-ui cursor-pointer"
            >
              <span>Sign Out</span>
              <LogOut className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
