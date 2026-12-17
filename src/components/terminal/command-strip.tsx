import { Terminal } from "lucide-react";

export function CommandStrip({
  command,
  hint = "press / to search",
}: {
  command: string;
  hint?: string;
}) {
  return (
    <div className="command-strip flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-card px-4 py-3">
      <Terminal className="h-4 w-4 text-primary" />
      <span className="font-mono text-xs text-muted-foreground">$</span>
      <code className="font-mono text-sm font-medium text-foreground">{command}</code>
      <span className="ml-auto font-mono text-xs text-fg-subtle">
        {hint}
      </span>
    </div>
  );
}
