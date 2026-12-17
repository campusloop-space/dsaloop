import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRoadmapsIndex } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Structured DSA Roadmaps | DSALoop",
  description: "Curated, ordered learning paths for DSA fundamentals, dynamic programming, trees, and graphs.",
  keywords: ["dsa roadmap", "leetcode roadmap", "interview roadmap", "campus placements roadmap"],
  canonicalPath: "/roadmaps",
});

export default function RoadmapsPage() {
  const roadmaps = getRoadmapsIndex();

  return (
    <div className="container py-10 md:py-12">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Roadmaps", path: "/roadmaps" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Structured Roadmaps
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
          Follow ordered conceptual pathways that build intuition progressively from basic data structures to advanced techniques.
        </p>
      </header>

      <div className="mt-8 grid md:grid-cols-2 gap-4">
        {roadmaps.map((r) => (
          <Link
            key={r.slug}
            href={`/roadmaps/${r.slug}`}
            className="group rounded-2xl border border-border bg-card p-6 transition-ui hover:border-border-strong flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-heading text-xl font-bold text-foreground group-hover:text-brand-text transition-ui">
                  {r.name}
                </h2>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-ui">
                  <ArrowRight className="size-4" />
                </div>
              </div>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {r.description}
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-border flex items-center justify-between text-xs">
              <span className="font-semibold text-brand-text tabular-nums">{r.steps.length} learning stages</span>
              <span className="text-fg-subtle">Step-by-step recall</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
