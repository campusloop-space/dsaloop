import type { Metadata } from "next";
import { getCompaniesIndex } from "@/lib/data/problems";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { CompanyDirectory } from "@/components/companies/company-directory";

export const metadata: Metadata = buildMetadata({
  title: "Company-Tagged Coding Questions (185+ Companies) — DSALoop by CampusLoop",
  description:
    "Curated LeetCode company-tagged problems for Google, Meta, Amazon, Microsoft, Goldman Sachs, TCS, and 180+ tech companies. Filter by last 30 days, 3 months, 6 months, and all-time. DSALoop by https://campusloop.space/",
  keywords: [
    "company tagged leetcode",
    "google coding interview questions",
    "amazon oa questions",
    "meta coding interview",
    "tcs nqt coding questions",
    "goldman sachs coding questions",
    "dsaloop",
    "campusloop",
  ],
  canonicalPath: "/companies",
});

export default function CompaniesPage() {
  const companies = getCompaniesIndex();

  return (
    <div className="container py-8 sm:py-12 max-w-6xl">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Companies", path: "/companies" },
        ]}
      />

      {/* Header section */}
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Company-Tagged Questions
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Practice problems filtered by frequency and time interval (last 30 days, 3 months, 6 months, all-time) across 185+ tech companies.
        </p>
      </header>

      {/* Interactive Directory */}
      <CompanyDirectory companies={companies as any} />
    </div>
  );
}
