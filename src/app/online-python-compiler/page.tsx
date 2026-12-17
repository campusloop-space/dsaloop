import type { Metadata } from "next";
import { getLanguageById } from "@/lib/compiler/languages";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { OnlineCompiler } from "@/components/compiler/online-compiler";
import { JsonLd } from "@/components/seo/json-ld";

const lang = getLanguageById("python")!;

export const metadata: Metadata = buildMetadata({
  title: lang.seoTitle,
  description: lang.seoDescription,
  keywords: lang.keywords,
  canonicalPath: lang.route,
});

export default function OnlinePythonCompilerPage() {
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
          { name: "Python Compiler", path: lang.route },
        ]}
      />

      <header className="mt-6 mb-8 max-w-3xl">
        <p className="text-xs font-mono text-muted-foreground">
          Python 3.12 · Stdin · Runtime Benchmark
        </p>
        <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Online Python Compiler &amp; Runner
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Write, execute, and debug Python 3 programs in your browser with full standard library support, standard input streams, execution time, and memory metrics.
        </p>
      </header>

      <OnlineCompiler initialLanguageId="python" />
    </div>
  );
}
