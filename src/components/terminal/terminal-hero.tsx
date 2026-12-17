import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TerminalHero({
  problemCount,
  patternCount,
  topicCount,
  languageCount,
}: {
  problemCount: number;
  patternCount: number;
  topicCount: number;
  languageCount: number;
}) {
  return (
    <section className="border-b border-border bg-bg py-12 sm:py-16 lg:py-20">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.05]">
              Stop grinding at random.
              <span className="block text-primary mt-1">Master reusable patterns.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
              DSALoop organizes coding interview preparation into structured roadmaps, algorithmic patterns, multi-language solutions, and a browser code runner.
            </p>

            <p className="mt-4 text-xs sm:text-sm font-medium text-fg-subtle tabular-nums">
              {problemCount.toLocaleString()} problems · {patternCount} patterns · {topicCount} topics · {languageCount} languages
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/roadmaps/dsa-fundamentals">
                  <Compass className="size-4" />
                  <span>Start Roadmap</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/problems">
                  <BookOpen className="size-4" />
                  <span>Browse Problems</span>
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/online-compiler">
                  <Terminal className="size-4" />
                  <span>Online Compiler</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Focused Pattern Signal Preview */}
          <div className="w-full rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <p className="text-xs font-medium text-fg-subtle">Featured pattern</p>
                <h2 className="mt-0.5 font-heading text-xl font-bold text-foreground">
                  Sliding Window
                </h2>
              </div>
              <span className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand-text">
                O(n) linear pass
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-surface-muted p-4 border border-border">
              <p className="text-xs font-semibold text-brand-text">When to reach for it</p>
              <p className="mt-1.5 text-sm font-semibold text-foreground leading-snug">
                Contiguous subarray or substring with a moving target sum, constraint, or window length.
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                Expand the right pointer to include elements; shrink from the left once the invariant breaks.
              </p>
            </div>

            <pre className="mt-4 overflow-x-auto rounded-xl bg-code-bg p-3.5 font-mono text-xs leading-relaxed text-[#f5f3fa]">
              <code>{`let left = 0, best = 0;\nfor (let right = 0; right < nums.length; right++) {\n  // expand window[right], shrink left while invalid\n  best = Math.max(best, right - left + 1);\n}`}</code>
            </pre>

            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Practice curated Sliding Window problems
              </p>
              <Link
                href="/patterns/sliding-window"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline shrink-0"
              >
                <span>Open pattern</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
