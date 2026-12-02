import type { SVGProps } from "react";
import { cn } from "./cn";

interface SpinnerProps extends SVGProps<SVGSVGElement> {
  size?: number;
  thickness?: number;
  color?: string;
}

export function Spinner({
  size = 24,
  thickness = 3,
  color = "oracle-cyan",
  className,
  ...props
}: SpinnerProps) {
  return (
    <svg
      className={cn("animate-spin", "h-6 w-6", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <circle
        className={cn(`text-${color}`, "opacity-25")}
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className={cn(`text-${color}`)}
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.96 7.96 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        fill="currentColor"
      />
    </svg>
  );
}

export interface LoadingProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label, className }: LoadingProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-12 text-oracle-muted", className)}>
      <Spinner size={32} thickness={4} />
      {label ? <span className="text-sm">{label}</span> : null}
    </div>
  );
}
