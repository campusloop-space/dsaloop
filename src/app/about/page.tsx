import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = buildMetadata({
  title: "About DSALoop — CampusLoop DSA Workspace",
  description: siteConfig.description,
  keywords: ["about dsaloop", "campusloop dsa", "campusloop interview platform"],
  canonicalPath: "/about",
});

export default function AboutPage() {
  return (
    <div className="container py-10 md:py-12 max-w-3xl">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />

      <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-3.5">
          <Image
            src="/campusloop-icon.svg"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0"
          />
          <div>
            <p className="text-xs font-semibold text-brand-text">
              CampusLoop Ecosystem
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground">
              About DSALoop
            </h1>
          </div>
        </div>

        <p className="mt-6 text-sm sm:text-base text-muted-foreground leading-relaxed">
          DSALoop is an open, student-first DSA and coding interview platform built for the{" "}
          <a
            href="https://campusloop.space"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-foreground hover:text-brand-text transition-ui underline"
          >
            CampusLoop
          </a>{" "}
          community. We organize open solution datasets into a pattern-first learning workspace with curated roadmaps, multi-language solutions, and local-first progress tracking.
        </p>

        <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
          We focus on building algorithmic intuition—spotting why two pointers works, when to slide a window, or how tree recursion maps into dynamic programming.
        </p>

        <p className="mt-4 text-xs sm:text-sm text-muted-foreground leading-relaxed pt-4 border-t border-border">
          We do not republish official proprietary LeetCode content. Reference the official platform for full contest benchmarks. Solution implementations are attributed under MIT license — see{" "}
          <Link href="/about/attribution" className="text-brand-text font-semibold hover:underline">
            attribution
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
