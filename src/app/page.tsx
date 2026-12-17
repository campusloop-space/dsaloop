import Link from "next/link";
import { ArrowRight, Building2, Layers3, Route, Server } from "lucide-react";
import {
  getManifest,
  getProblemsIndex,
  getRoadmapsIndex,
} from "@/lib/data/problems";
import { DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TerminalHero } from "@/components/terminal/terminal-hero";

export default function HomePage() {
  const manifest = getManifest();
  const problems = getProblemsIndex().slice(0, 6);
  const roadmaps = getRoadmapsIndex().slice(0, 4);

  return (
    <div>
      <TerminalHero
        problemCount={manifest?.problemCount ?? 0}
        patternCount={manifest?.patternCount ?? 0}
        topicCount={manifest?.topicCount ?? 0}
        languageCount={manifest?.languages.length ?? 0}
      />

      {/* Core Learning Tracks */}
      <section className="container py-12 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Choose a study track
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Move from core fundamentals to company-tagged sets and system architecture without switching tools.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/roadmaps/dsa-fundamentals",
              icon: Route,
              title: "Follow a Roadmap",
              desc: "Ordered milestones from arrays and hashing to trees, graphs, and DP.",
              action: "Explore Roadmaps",
            },
            {
              href: "/system-design",
              icon: Server,
              title: "System Design",
              desc: "28 architecture chapters with scaling estimates and diagrams.",
              action: "Read Chapters",
            },
            {
              href: "/companies",
              icon: Building2,
              title: "Company Tracks",
              desc: "185+ companies filtered by 30-day, 3-month, and all-time frequency.",
              action: "View Companies",
            },
            {
              href: "/patterns",
              icon: Layers3,
              title: "Learn by Pattern",
              desc: "Sliding window, two pointers, binary search, intervals, and traversals.",
              action: "View Patterns",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full justify-between">
                  <CardHeader>
                    <div className="flex size-10 items-center justify-center rounded-xl bg-brand-subtle text-brand-text">
                      <Icon className="size-4" />
                    </div>
                    <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
                    <CardDescription className="mt-1 text-xs leading-relaxed">
                      {item.desc}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <span className="inline-flex items-center text-xs font-semibold text-brand-text group-hover:underline">
                      {item.action}
                      <ArrowRight className="ml-1 size-3.5 transition-ui group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Structured Roadmaps */}
      <section className="border-y border-border bg-surface-muted/60">
        <div className="container py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Structured roadmaps
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Sequence topics in the order interviews build on them.
              </p>
            </div>
            <Link
              href="/roadmaps"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:underline"
            >
              <span>View all roadmaps</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {roadmaps.map((roadmap) => (
              <Link key={roadmap.slug} href={`/roadmaps/${roadmap.slug}`} className="group block">
                <Card className="h-full">
                  <CardContent className="p-5 flex flex-col justify-between h-full">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-foreground group-hover:text-brand-text transition-ui">
                          {roadmap.name}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-2">
                          {roadmap.description}
                        </p>
                      </div>
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-ui">
                        <ArrowRight className="size-4" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-border flex items-center gap-2 text-xs font-medium text-muted-foreground tabular-nums">
                      <span>{roadmap.steps.length} milestones</span>
                      <span aria-hidden>·</span>
                      <span>Self-paced</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Practice & Study Sheets */}
      <section className="container py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
                  Warm-up problems
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Jump directly into high-yield problems with interactive editor support.
                </p>
              </div>
              <Link
                href="/problems"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:underline shrink-0"
              >
                <span>All problems</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {problems.map((problem) => (
                <Link
                  key={problem.slug}
                  href={`/problems/${problem.slug}`}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 transition-ui hover:bg-surface-muted group"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground group-hover:text-brand-text transition-ui">
                      <span className="mr-2 font-mono text-xs text-fg-subtle tabular-nums">
                        #{problem.number}
                      </span>
                      {problem.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
                      {problem.topics.slice(0, 2).map((t) => t.replace(/-/g, " ")).join(" · ")}
                    </p>
                  </div>
                  <DifficultyBadge difficulty={problem.difficulty} />
                </Link>
              ))}
            </div>

            <div className="mt-4 sm:hidden">
              <Link
                href="/problems"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:underline"
              >
                <span>Browse all problems</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <div>
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
                Interview sheets
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Curated checklists with local progress tracking.
              </p>
            </div>

            <div className="mt-6 grid gap-3">
              {[
                {
                  href: "/blind-75",
                  title: "Blind 75 Sheet",
                  desc: "75 essential problems covering the core interview patterns.",
                  badge: "75 problems",
                },
                {
                  href: "/grind-169",
                  title: "Grind 169 Path",
                  desc: "Extended coverage for 4–8 week interview prep sprints.",
                  badge: "169 problems",
                },
                {
                  href: "/companies",
                  title: "Company Question Sets",
                  desc: "Problems grouped by recent company rounds and frequency.",
                  badge: "185 companies",
                },
                {
                  href: "/dashboard",
                  title: "Progress & Bookmarks",
                  desc: "Solved status, confidence notes, and review queue stored locally.",
                  badge: "Local storage",
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-border bg-card p-4 transition-ui hover:border-border-strong hover:bg-surface-muted/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-foreground group-hover:text-brand-text transition-ui">
                          {item.title}
                        </p>
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-ui group-hover:translate-x-0.5 group-hover:text-brand-text" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Local-First Footer Banner */}
      <section className="container pb-6">
        <div className="rounded-2xl border border-border bg-surface-muted p-6 sm:p-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Private local progress, no account required.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Solved counts, study queues, code drafts, and revision notes are saved right inside your browser, with optional CampusLoop sign-in.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button asChild>
              <Link href="/dashboard">
                <span>Open Dashboard</span>
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/online-compiler">Try Compiler</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
