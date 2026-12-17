import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCompany, getCompaniesIndex } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { CompanyTrackView } from "@/components/companies/company-track-view";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCompaniesIndex().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) return {};

  return buildMetadata({
    title: `${company.name} Interview Questions & Problems — DSALoop by CampusLoop`,
    description: `Master high-frequency ${company.name} coding interview questions, problem frequency, and solutions. DSALoop by https://campusloop.space/`,
    canonicalPath: `/companies/${company.slug}`,
    keywords: [
      `${company.name.toLowerCase()} interview questions`,
      `${company.name.toLowerCase()} leetcode`,
      `${company.name.toLowerCase()} coding test`,
      `${company.name.toLowerCase()} online assessment`,
      "placement preparation",
      "dsaloop",
      "campusloop",
    ],
  });
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) notFound();

  const initial = company.name.charAt(0).toUpperCase();

  return (
    <div className="container py-8 sm:py-12 max-w-6xl">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Companies", path: "/companies" },
          { name: company.name, path: `/companies/${company.slug}` },
        ]}
      />

      {/* Company Header */}
      <header className="mt-6 mb-8 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="size-12 rounded-2xl bg-brand-subtle flex items-center justify-center font-heading font-bold text-xl text-brand-text shrink-0">
            {initial}
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground tabular-nums">
              Company Track · {company.problemCount} tagged problems
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              {company.name} Interview Questions
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
          {company.description}
        </p>

        {company.difficultyBreakdown && (
          <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs tabular-nums">
            <span className="px-2.5 py-1 rounded-full bg-easy-bg text-easy border border-easy/25 font-semibold">
              {company.difficultyBreakdown.easy} Easy
            </span>
            <span className="px-2.5 py-1 rounded-full bg-medium-bg text-medium border border-medium/25 font-semibold">
              {company.difficultyBreakdown.medium} Medium
            </span>
            <span className="px-2.5 py-1 rounded-full bg-hard-bg text-hard border border-hard/25 font-semibold">
              {company.difficultyBreakdown.hard} Hard
            </span>
          </div>
        )}
      </header>

      {/* Interactive Timeframe Track Table */}
      <CompanyTrackView company={company} />
    </div>
  );
}
