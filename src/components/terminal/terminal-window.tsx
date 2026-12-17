import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function TerminalWindow({
  title = "algoforge — zsh",
  children,
  className,
  status = "ready",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  status?: string;
}) {
  return (
    <div
      className={cn(
        "terminal-window overflow-hidden rounded-2xl border border-border bg-code-bg text-[#f5f3fa]",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="terminal-dot bg-danger" />
          <span className="terminal-dot bg-warning" />
          <span className="terminal-dot bg-success" />
          <span className="ml-2 hidden text-xs font-medium text-[#cbc6d9] sm:inline">
            {title}
          </span>
        </div>
        <span className="font-mono text-xs text-[#6ee9b5]">
          {status}
        </span>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
