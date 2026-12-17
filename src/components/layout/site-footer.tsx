import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { PWAInstallButton } from "@/components/pwa-install-button";

const FOOTER_GROUPS = [
  {
    title: "Learning Tracks",
    links: [
      { label: "Problems Vault", href: "/problems" },
      { label: "Online Compilers", href: "/online-compiler" },
      { label: "Algorithm Patterns", href: "/patterns" },
      { label: "Structured Roadmaps", href: "/roadmaps" },
      { label: "Topic Explorer", href: "/topics" },
      { label: "Programming Languages", href: "/languages/python" },
    ],
  },
  {
    title: "Interview Sets",
    links: [
      { label: "Blind 75 Sheet", href: "/blind-75" },
      { label: "Grind 169 Sheet", href: "/grind-169" },
      { label: "Company Question Sets", href: "/companies" },
      { label: "System Design Concepts", href: "/system-design" },
      { label: "Interview Guides", href: "/guides" },
    ],
  },
  {
    title: "CampusLoop",
    links: [
      { label: "CampusLoop Space", href: "https://campusloop.space", external: true },
      { label: "Academic Notes Vault", href: "https://campusloop.space/academics", external: true },
      { label: "About DSALoop", href: "/about" },
      { label: "Technical Glossary", href: "/glossary" },
      { label: "Visual Sitemap", href: "/sitemap-html" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface-muted text-foreground">
      <div className="container py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 transition-ui hover:opacity-90">
              <Image
                src="/campusloop-icon.svg"
                alt=""
                width={28}
                height={28}
                className="size-7 shrink-0"
              />
              <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                DSA<span className="text-primary">Loop</span>
              </span>
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              An open, student-first DSA, online compiler, and system design workspace by{" "}
              <a
                href="https://campusloop.space/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-foreground hover:text-primary underline underline-offset-4"
              >
                CampusLoop
              </a>
              .
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <PWAInstallButton variant="footer" />
              <a
                href="https://github.com/campusloop-space/dsaloop"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-sunken transition-ui"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
                  {group.title}
                </h2>
                <ul className="mt-3.5 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        target={"external" in link && link.external ? "_blank" : undefined}
                        rel={"external" in link && link.external ? "noreferrer" : undefined}
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-ui"
                      >
                        <span>{link.label}</span>
                        {"external" in link && link.external ? (
                          <ArrowUpRight className="size-3 text-fg-subtle" />
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} DSALoop by{" "}
            <a
              href="https://campusloop.space/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-foreground hover:text-primary underline-offset-4 hover:underline"
            >
              CampusLoop
            </a>
            . Open-source placement preparation.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-foreground transition-ui">
              About
            </Link>
            <Link href="/about/attribution" className="hover:text-foreground transition-ui">
              Attribution
            </Link>
            <Link href="/sitemap-html" className="hover:text-foreground transition-ui">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
