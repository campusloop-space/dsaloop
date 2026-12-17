import Link from "next/link";
import { SearchX } from "lucide-react";
import { DifficultyBadge } from "@/components/ui/badge";
import type { ProblemIndexEntry } from "@/lib/schema/types";

export function ProblemList({
  problems,
  emptyMessage = "No problems found.",
}: {
  problems: ProblemIndexEntry[];
  emptyMessage?: string;
}) {
  if (problems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface-muted/40 p-12 text-center flex flex-col items-center justify-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-subtle text-brand-text">
          <SearchX className="size-6" />
        </div>
        <p className="mt-4 font-heading text-base font-bold text-foreground">{emptyMessage}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your filters or browsing by topic or roadmap.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold text-muted-foreground sm:grid-cols-[4rem_minmax(0,1fr)_7rem_14rem]">
        <span>#</span>
        <span>Problem</span>
        <span className="hidden sm:block">Difficulty</span>
        <span className="hidden sm:block">Topics</span>
      </div>

      <ul className="divide-y divide-border">
        {problems.map((problem) => (
          <li key={problem.slug}>
            <Link
              href={`/problems/${problem.slug}`}
              className="grid min-h-14 grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-ui hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none sm:grid-cols-[4rem_minmax(0,1fr)_7rem_14rem] group"
            >
              <span className="font-mono text-xs tabular-nums text-fg-subtle font-medium">
                {problem.number}
              </span>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground group-hover:text-brand-text transition-ui">
                    {problem.title}
                  </p>
                  <span className="hidden rounded-full bg-surface-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums sm:inline">
                    ~{problem.estimatedMinutes}m
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground sm:hidden">
                  {problem.topics.slice(0, 2).map((t) => t.replace(/-/g, " ")).join(" · ")}
                </p>
              </div>

              <div className="shrink-0">
                <DifficultyBadge difficulty={problem.difficulty} />
              </div>

              <p className="hidden truncate text-xs capitalize text-muted-foreground sm:block">
                {problem.topics.slice(0, 3).map((t) => t.replace(/-/g, " ")).join(" · ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
