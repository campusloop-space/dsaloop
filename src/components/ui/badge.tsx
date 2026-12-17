import { cn } from "@/lib/utils/cn";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "easy" | "medium" | "hard" | "outline" | "muted" | "secondary";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-normal border transition-ui leading-normal tabular-nums",
        variant === "default" && "bg-brand-subtle text-brand-text border-brand-subtle-border",
        variant === "secondary" && "bg-secondary text-foreground border-border",
        variant === "easy" && "bg-easy-bg text-easy border-easy/25",
        variant === "medium" && "bg-medium-bg text-medium border-medium/25",
        variant === "hard" && "bg-hard-bg text-hard border-hard/25",
        variant === "outline" && "border-border bg-card text-muted-foreground",
        variant === "muted" && "bg-muted text-muted-foreground border-border",
        className
      )}
      {...props}
    />
  );
}

export function DifficultyBadge({
  difficulty,
}: {
  difficulty: "Easy" | "Medium" | "Hard";
}) {
  const variant =
    difficulty === "Easy" ? "easy" : difficulty === "Medium" ? "medium" : "hard";
  return <Badge variant={variant}>{difficulty}</Badge>;
}
