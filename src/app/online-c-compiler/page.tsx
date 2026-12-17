import type { Metadata } from "next";
import { getLanguageById } from "@/lib/compiler/languages";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { OnlineCompiler } from "@/components/compiler/online-compiler";
import { JsonLd } from "@/components/seo/json-ld";

const lang = getLanguageById("c")!;

export const metadata: Metadata = buildMetadata({
  title: lang.seoTitle,
  description: lang.seoDescription,
  keywords: lang.keywords,
  canonicalPath: lang.route,
});

export default function OnlineCCompilerPage() {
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
          { name: "C Compiler", path: lang.route },
        ]}
      />

      <header className="mt-6 mb-8 max-w-3xl">
        <p className="text-xs font-mono text-muted-foreground">
          GCC 13.2 · C17 · Stdin &amp; Scanf
        </p>
        <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Online C Compiler (GCC 13.2)
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Write, compile, and execute C programs online in your browser with GCC. Supports pointers, memory allocation, standard input, and formatted console diagnostics.
        </p>
      </header>

      <OnlineCompiler initialLanguageId="c" />
    </div>
  );
}
