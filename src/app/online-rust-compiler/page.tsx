import type { Metadata } from "next";
import { getLanguageById } from "@/lib/compiler/languages";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { OnlineCompiler } from "@/components/compiler/online-compiler";
import { JsonLd } from "@/components/seo/json-ld";

const lang = getLanguageById("rust")!;

export const metadata: Metadata = buildMetadata({
  title: lang.seoTitle,
  description: lang.seoDescription,
  keywords: lang.keywords,
  canonicalPath: lang.route,
});

export default function OnlineRustCompilerPage() {
  const compilerJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: lang.seoTitle,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: lang.seoDescription,
  };

  return (
    <div className="container py-8 sm:py-12 max-w-6xl">
      <JsonLd data={compilerJsonLd} />

      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Online Compilers", path: "/online-compiler" },
          { name: "Rust Compiler", path: lang.route },
        ]}
      />

      <header className="mt-6 mb-8 max-w-3xl">
        <p className="text-xs font-mono text-muted-foreground">
          Rust 1.82 · Borrow Checker · 2021 Edition
        </p>
        <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Online Rust Compiler (Rust 1.82)
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Compile and test Rust 1.82 code online with rustc. Features borrow checker diagnostics, memory safety analysis, standard collections, and zero-cost abstractions.
        </p>
      </header>

      <OnlineCompiler initialLanguageId="rust" />
    </div>
  );
}
