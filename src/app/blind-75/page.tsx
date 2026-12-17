import type { Metadata } from "next";
import { getCollection, getProblemsBySlugs } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ProblemList } from "@/components/problem/problem-list";

export const metadata: Metadata = buildMetadata({
  title: "Blind 75 Sheet & Solutions | DSALoop",
  description:
    "Complete Blind 75 questions list with explanations, pattern breakdowns, and multi-language solutions on CampusLoop.",
  keywords: ["blind 75", "blind 75 leetcode", "blind 75 solutions", "dsa interview prep"],
  canonicalPath: "/blind-75",
});

export default function Blind75Page() {
  const col = getCollection("blind-75");
  const problems = getProblemsBySlugs(col?.problemSlugs ?? []);

  return (
    <div className="container py-10 md:py-12">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Blind 75", path: "/blind-75" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Blind 75 Curated Sheet
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
          {col?.description ??
            "The classic high-ROI interview question set. Work through them pattern-by-pattern to build solid placement confidence."}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <span className="rounded-full bg-brand-subtle border border-brand-subtle-border px-3 py-1 text-xs font-semibold text-brand-text tabular-nums">
            {problems.length} curated problems
          </span>
        </div>
      </header>

      <div className="mt-8">
        <ProblemList problems={problems} />
      </div>
    </div>
  );
}
