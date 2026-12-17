import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-ui press-scale outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover font-semibold",
        primary:
          "bg-primary text-primary-foreground hover:bg-primary-hover font-semibold",
        soft:
          "bg-primary-soft text-brand-text border-primary-soft-border hover:bg-brand-subtle-border/60 font-semibold",
        secondary:
          "bg-secondary text-foreground border-border hover:bg-surface-sunken font-semibold",
        outline:
          "border-border bg-card text-foreground hover:bg-muted font-medium",
        ghost: "text-foreground hover:bg-muted font-medium",
        destructive:
          "bg-danger-subtle text-danger-text border-danger/25 hover:bg-danger-subtle/80 font-semibold",
        pill: "rounded-full bg-primary-soft text-brand-text border-primary-soft-border hover:bg-brand-subtle-border/60 font-semibold",
        link: "text-brand-text underline-offset-4 hover:underline font-semibold",
      },
      size: {
        default: "h-10 gap-2 px-4 text-sm",
        sm: "h-9 gap-1.5 px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-8 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        lg: "h-11 gap-2.5 px-5 text-sm font-semibold",
        icon: "size-10 rounded-full",
        "icon-sm": "size-9 rounded-full",
        "icon-xs": "size-8 rounded-full",
        "icon-lg": "size-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  children,
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    const child = React.Children.only(children);
    if (!React.isValidElement(child)) {
      throw new Error("Button with asChild requires a single React element child.");
    }

    const childClassName =
      typeof child.props === "object" &&
      child.props !== null &&
      "className" in child.props &&
      typeof child.props.className === "string"
        ? child.props.className
        : undefined;

    return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
      ...props,
      "data-slot": "button",
      "data-variant": variant,
      "data-size": size,
      className: cn(classes, childClassName),
    });
  }

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
}

export { Button, buttonVariants };
