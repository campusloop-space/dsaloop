"use client";

import { useEffect, useState } from "react";
import { Download, Check, Smartphone, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function PWAInstallButton({
  className,
  variant = "button",
}: {
  className?: string;
  variant?: "button" | "minimal" | "footer";
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    // Check if already running standalone
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    ) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowGuideModal(false);
      }
    };
    if (showGuideModal) {
      window.addEventListener("keydown", handleKeyDown);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [showGuideModal]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      // Show fallback guide for iOS / browser where prompt is not programmatically triggered
      setShowGuideModal(true);
    }
  };

  if (isInstalled) {
    return (
      <div className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
        <Check className="size-3.5 text-success-text" />
        <span>DSALoop Installed</span>
      </div>
    );
  }

  return (
    <>
      {variant === "footer" ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-foreground bg-muted hover:bg-surface-sunken border border-border hover:border-border-strong transition-ui cursor-pointer",
            className
          )}
          title="Install DSALoop as a desktop or mobile application"
        >
          <Smartphone className="size-3.5 text-primary" />
          <span>Install App</span>
        </button>
      ) : variant === "minimal" ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-ui cursor-pointer",
            className
          )}
          title="Install App"
        >
          <Download className="size-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-foreground bg-card hover:bg-muted border border-border transition-ui cursor-pointer",
            className
          )}
        >
          <Download className="size-3.5 text-primary" />
          <span>Install DSALoop</span>
        </button>
      )}

      {/* Instructional modal for iOS / manual browsers */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl bg-surface-raised p-6 text-foreground shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="absolute top-3.5 right-3.5 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-ui cursor-pointer"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-xl bg-brand-subtle flex items-center justify-center text-brand-text shrink-0">
                <Smartphone className="size-5" />
              </div>
              <div>
                <h3 id="pwa-install-title" className="font-heading text-base font-bold">Install DSALoop</h3>
                <p className="text-xs text-muted-foreground">Add to Home Screen or Desktop</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-muted-foreground leading-relaxed my-4">
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <p className="font-semibold text-foreground mb-1">On iOS (Safari):</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px]">
                  <li>Tap the <strong>Share</strong> button at bottom</li>
                  <li>Scroll and tap <strong>Add to Home Screen</strong></li>
                </ol>
              </div>

              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <p className="font-semibold text-foreground mb-1">On Chrome / Edge / Android:</p>
                <p className="text-[11px]">
                  Click the <strong>Install</strong> icon on the right side of the URL bar, or open the browser menu (⋮) and tap <strong>Install App</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-xs transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
