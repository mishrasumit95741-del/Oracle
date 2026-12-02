import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-oracle-border bg-oracle-panel text-oracle-muted",
        primary: "border-oracle-primary/20 bg-oracle-primary/10 text-oracle-primary",
        success: "border-oracle-success/20 bg-oracle-success/10 text-oracle-success",
        warning: "border-oracle-warning/20 bg-oracle-warning/10 text-oracle-warning",
        danger: "border-oracle-danger/20 bg-oracle-danger/10 text-oracle-danger",
        cyan: "border-oracle-cyan/20 bg-oracle-cyan/10 text-oracle-cyan",
        violet: "border-oracle-violet/20 bg-oracle-violet/10 text-oracle-violet",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  tone?: BadgeVariant;
  statusTone?: BadgeVariant;
}

type BadgeVariant = "default" | "primary" | "success" | "warning" | "danger" | "cyan" | "violet";

const toneToVariant: Record<string, BadgeVariant> = {
  default: "default",
  primary: "primary",
  success: "success",
  warning: "warning",
  danger: "danger",
  cyan: "cyan",
  violet: "violet",
};
export function statusTone(value: string | null | undefined): BadgeVariant {
  if (!value) {
    return "default";
  }
  const v = String(value).toLowerCase();
  if (
    v.includes("completed") ||
    v.includes("success") ||
    v.includes("done") ||
    v.includes("active") ||
    v.includes("admin")
  ) {
    return "success";
  }
  if (v.includes("failed") || v.includes("error") || v.includes("danger")) {
    return "danger";
  }
  if (v.includes("pending") || v.includes("running") || v.includes("queued")) {
    return "warning";
  }
  if (v.includes("user")) {
    return "primary";
  }
  return "default" as BadgeVariant;
}

export function Badge({
  className,
  variant,
  tone,
  statusTone,
  ...props
}: BadgeProps) {
  const resolvedVariant = tone ?? statusTone ?? variant;
  return (
    <span
      className={cn(
        badgeVariants({ variant: toneToVariant[resolvedVariant ?? "default"] ?? "default" }),
        className
      )}
      {...props}
    />
  );
}

interface StatBadgeProps {
  value: string | number;
  label: ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function StatBadge({
  value,
  label,
  trend,
  className,
}: StatBadgeProps) {
  const trendVariant =
    trend === "up"
      ? "text-oracle-success"
      : trend === "down"
        ? "text-oracle-danger"
        : "text-oracle-muted";
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xl font-semibold text-oracle-text">{value}</span>
      <span className={cn("text-xs font-medium uppercase tracking-wider", trendVariant)}>
        {label}
      </span>
    </div>
  );
}
