import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { DashboardClient } from "@/components/dashboard-client";

export const metadata: Metadata = buildMetadata(
  {
    title: "Progress Dashboard & Bookmarks | DSALoop",
    description: "Local progress, bookmarks, practice streaks, notes, and review queue on CampusLoop.",
    keywords: ["leetcode progress", "study streak", "coding practice dashboard", "dsaloop progress"],
    canonicalPath: "/dashboard",
  },
  {
    robots: {
      index: false,
      follow: true,
    },
  },
);

export default function DashboardPage() {
  return (
    <div className="container py-10 md:py-12">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Progress", path: "/dashboard" }]} />

      <header className="mt-6 max-w-2xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Your Progress &amp; Vault
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
          Your study state is saved locally in browser storage—solved problems, streaks, notes, and review queues stay lightweight without requiring an account.
        </p>
      </header>

      <div className="mt-8">
        <DashboardClient />
      </div>
    </div>
  );
}
