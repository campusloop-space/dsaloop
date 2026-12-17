import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPatternsIndex } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Algorithm Patterns Explorer | DSALoop",
  description: "Master sliding window, two pointers, DP, Union-Find, and reusable interview coding patterns.",
  keywords: ["coding patterns", "sliding window", "two pointers", "union find", "interview patterns", "dsa patterns"],
  canonicalPath: "/patterns",
});

export default function PatternsPage() {
  const patterns = getPatternsIndex().sort((a, b) => b.problemCount - a.problemCount);

  return (
    <div className="container py-10 md:py-12">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Patterns", path: "/patterns" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Algorithmic Patterns
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
          Pattern recognition turns random problem grinding into repeatable interview intuition.
        </p>
      </header>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {patterns.map((p) => (
          <Link
            key={p.slug}
            href={`/patterns/${p.slug}`}
            className="group rounded-2xl border border-border bg-card p-5 transition-ui hover:border-border-strong flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-foreground group-hover:text-brand-text transition-ui">
                  {p.name}
                </h2>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-ui">
                  <ArrowRight className="size-4" />
                </div>
              </div>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-3">
                {p.description}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
              <span className="font-semibold text-brand-text tabular-nums">{p.problemCount} curated problems</span>
              <span className="text-fg-subtle">O(n) target</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
