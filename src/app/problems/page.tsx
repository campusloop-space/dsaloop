import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getProblemsIndex, PROBLEMS_PAGE_SIZE } from "@/lib/data/problems";
import { ProblemList } from "@/components/problem/problem-list";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { buildMetadata } from "@/lib/seo/metadata";
import { ProblemPagination } from "@/components/problem/problem-pagination";

export const metadata: Metadata = buildMetadata({
  title: "LeetCode & DSA Problems — Patterns, Roadmaps & Solutions | DSALoop",
  description:
    "Browse 3,000+ coding interview problems with pattern breakdowns, multi-language solutions, and complexity analysis on CampusLoop.",
  keywords: ["leetcode problems", "coding interview problems", "dsa problems", "algorithm solutions", "campusloop dsa"],
  canonicalPath: "/problems",
});

export default function ProblemsPage() {
  const problems = getProblemsIndex();
  const currentProblems = problems.slice(0, PROBLEMS_PAGE_SIZE);

  return (
    <div className="container py-10 md:py-12">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Problems", path: "/problems" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Problems
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <span className="tabular-nums font-medium text-foreground">{problems.length.toLocaleString()}</span> problems organized for pattern mastery instead of rote memorization. Open any problem to inspect its algorithmic intuition, reference code, and sandbox runner.
        </p>
      </header>

      <div className="mt-7 flex flex-wrap gap-2">
        <Link
          href="/search"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:border-border-strong hover:bg-surface-muted transition-ui"
        >
          <Search className="size-3.5 text-muted-foreground" />
          <span>Search problems</span>
        </Link>
        {[
          ["/patterns", "Browse by Pattern"],
          ["/roadmaps", "View Roadmaps"],
          ["/blind-75", "Blind 75 Sheet"],
          ["/topics", "Browse Topics"],
          ["/companies", "Company Tags"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3.5 py-2 text-xs font-medium text-muted-foreground hover:border-border-strong hover:text-foreground transition-ui"
          >
            <span>{label}</span>
            <ArrowRight className="size-3 text-fg-subtle" />
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <ProblemList problems={currentProblems} />
        <ProblemPagination currentPage={1} totalItems={problems.length} />
      </div>
    </div>
  );
}
