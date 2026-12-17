import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Image as ImageIcon } from "lucide-react";
import { getSystemDesignIndex } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "System Design Interview Primer (28 Chapters) — DSALoop by CampusLoop",
  description:
    "Comprehensive 28-chapter system design guide with architecture diagrams, back-of-the-envelope estimation, rate limiters, distributed message queues, and real-world system designs. DSALoop by https://campusloop.space/",
  keywords: [
    "system design interview",
    "system design primer",
    "system design notes",
    "rate limiter design",
    "distributed systems",
    "url shortener system design",
    "chat system design",
    "dsaloop",
    "campusloop",
  ],
  canonicalPath: "/system-design",
});

export default function SystemDesignPage() {
  const chapters = getSystemDesignIndex().sort((a, b) => a.chapterNumber - b.chapterNumber);

  return (
    <div className="container py-8 sm:py-12 max-w-6xl">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "System Design", path: "/system-design" },
        ]}
      />

      {/* Header section */}
      <header className="mt-6 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          System Design Interview Guide
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          28 architecture chapters covering capacity estimation, distributed caches, message queues, and real-world system designs.
        </p>
      </header>

      {/* Chapters Grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((chapter) => (
          <Link
            key={chapter.slug}
            href={`/system-design/${chapter.slug}`}
            className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-ui hover:border-border-strong"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <span className="font-mono font-semibold text-xs px-2.5 py-0.5 rounded-full bg-brand-subtle text-brand-text">
                  Chapter {String(chapter.chapterNumber).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3" />
                    {chapter.readTimeMinutes} min
                  </span>
                  {chapter.imagesCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon className="size-3" />
                      {chapter.imagesCount}
                    </span>
                  )}
                </div>
              </div>

              <h2 className="mt-3 font-heading text-lg font-bold tracking-tight text-foreground group-hover:text-brand-text transition-ui line-clamp-2">
                {chapter.title}
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                {chapter.subtitle}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex flex-wrap gap-1.5">
              {chapter.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface-muted text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
              {chapter.tags.length > 3 && (
                <span className="text-xs text-fg-subtle tabular-nums">
                  +{chapter.tags.length - 3}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
