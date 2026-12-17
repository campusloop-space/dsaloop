import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Image as ImageIcon, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import {
  getAllSystemDesignSlugs,
  getSystemDesignChapter,
} from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { MarkdownBody } from "@/components/markdown-body";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSystemDesignSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getSystemDesignChapter(slug);
  if (!chapter) return {};

  return buildMetadata({
    title: `${chapter.title} (Chapter ${chapter.chapterNumber}) — System Design Interview | DSALoop by CampusLoop`,
    description: `${chapter.subtitle} • DSALoop by https://campusloop.space/`,
    canonicalPath: `/system-design/${chapter.slug}`,
    keywords: [
      ...chapter.tags.map((t) => t.toLowerCase()),
      "system design interview",
      "distributed systems architecture",
      "dsaloop",
      "campusloop",
    ],
  });
}

export default async function SystemDesignChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const chapter = getSystemDesignChapter(slug);
  if (!chapter) notFound();

  return (
    <div className="container py-8 sm:py-12 max-w-6xl">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "System Design", path: "/system-design" },
          { name: chapter.title, path: `/system-design/${chapter.slug}` },
        ]}
      />

      {/* Chapter header */}
      <header className="mt-6 mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="font-mono font-semibold px-2.5 py-1 rounded-full bg-brand-subtle text-brand-text">
            Chapter {String(chapter.chapterNumber).padStart(2, "0")}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground px-2.5 py-1 rounded-full bg-surface-muted border border-border">
            <Clock className="size-3" />
            {chapter.readTimeMinutes} min read
          </span>
          {chapter.imagesCount > 0 && (
            <span className="inline-flex items-center gap-1 text-muted-foreground px-2.5 py-1 rounded-full bg-surface-muted border border-border">
              <ImageIcon className="size-3" />
              {chapter.imagesCount} diagrams
            </span>
          )}
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
          {chapter.title}
        </h1>

        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl leading-relaxed">
          {chapter.subtitle}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {chapter.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-medium px-2.5 py-1 rounded-full bg-surface-muted text-muted-foreground border border-border"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Content & Sidebar Grid */}
      <div className="grid lg:grid-cols-[1fr_260px] gap-10">
        <article className="min-w-0">
          <MarkdownBody html={chapter.html} />

          {/* Navigation between chapters */}
          <nav
            className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-6"
            aria-label="Chapter navigation"
          >
            {chapter.prevChapter ? (
              <Link
                href={`/system-design/${chapter.prevChapter.slug}`}
                className="group flex items-center gap-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-ui self-start"
              >
                <div className="size-9 rounded-full bg-surface-muted flex items-center justify-center group-hover:bg-brand-subtle group-hover:text-brand-text transition-ui">
                  <ChevronLeft className="size-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-medium text-fg-subtle">Previous Chapter</span>
                  <span className="font-heading font-bold text-foreground group-hover:text-brand-text transition-ui">
                    {chapter.prevChapter.title}
                  </span>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {chapter.nextChapter ? (
              <Link
                href={`/system-design/${chapter.nextChapter.slug}`}
                className="group flex items-center gap-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-ui self-end"
              >
                <div className="text-right">
                  <span className="block text-xs font-medium text-fg-subtle">Next Chapter</span>
                  <span className="font-heading font-bold text-foreground group-hover:text-brand-text transition-ui">
                    {chapter.nextChapter.title}
                  </span>
                </div>
                <div className="size-9 rounded-full bg-surface-muted flex items-center justify-center group-hover:bg-brand-subtle group-hover:text-brand-text transition-ui">
                  <ChevronRight className="size-4" />
                </div>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </article>

        {/* Sticky Table of Contents Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <BookOpen className="size-3.5 text-primary" />
                <span>On This Page</span>
              </div>

              {chapter.tableOfContents.length > 0 ? (
                <ul className="space-y-1.5 text-xs max-h-[60vh] overflow-y-auto pr-2">
                  {chapter.tableOfContents.map((item, idx) => (
                    <li
                      key={idx}
                      className={item.level === 3 ? "pl-3 text-muted-foreground" : "font-medium text-foreground"}
                    >
                      <a
                        href={`#${item.id}`}
                        className="hover:text-brand-text transition-ui block py-0.5 line-clamp-1"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Architecture deep dive</p>
              )}
            </div>

            <Link
              href="/system-design"
              className="inline-flex w-full min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-surface-muted hover:bg-surface-sunken px-4 py-2 text-xs font-semibold text-foreground transition-ui"
            >
              <BookOpen className="size-3.5" />
              <span>All 28 Chapters</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
