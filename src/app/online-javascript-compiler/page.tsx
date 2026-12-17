import type { Metadata } from "next";
import { getLanguageById } from "@/lib/compiler/languages";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { OnlineCompiler } from "@/components/compiler/online-compiler";
import { JsonLd } from "@/components/seo/json-ld";

const lang = getLanguageById("javascript")!;

export const metadata: Metadata = buildMetadata({
  title: lang.seoTitle,
  description: lang.seoDescription,
  keywords: lang.keywords,
  canonicalPath: lang.route,
});

export default function OnlineJavaScriptCompilerPage() {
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
          { name: "JavaScript Compiler", path: lang.route },
        ]}
      />

      <header className="mt-6 mb-8 max-w-3xl">
        <p className="text-xs font-mono text-muted-foreground">
          Node.js 20 · ES2024 · Console
        </p>
        <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Online JavaScript Compiler (Node.js 20)
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Run modern JavaScript code in your browser with Node.js 20. Features ES6+ syntax, console logging, formatted error stack traces, and instant evaluation.
        </p>
      </header>

      <OnlineCompiler initialLanguageId="javascript" />
    </div>
  );
}
