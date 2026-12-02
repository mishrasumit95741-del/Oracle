import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-oracle-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-oracle-primary text-white shadow-lg shadow-oracle-primary/20 hover:bg-oracle-primary-hover hover:shadow-oracle-primary/30 active:scale-95",
        secondary:
          "bg-oracle-elevated border border-oracle-border text-oracle-text hover:bg-oracle-panel hover:text-oracle-cyan active:scale-95",
        outline:
          "border border-oracle-border bg-transparent text-oracle-text hover:bg-oracle-elevated active:scale-95",
        ghost:
          "bg-transparent text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text active:scale-95",
        danger:
          "bg-oracle-danger text-white hover:bg-oracle-danger/90 shadow-lg shadow-oracle-danger/20 active:scale-95",
        success:
          "bg-oracle-success text-white hover:bg-oracle-success/90 shadow-lg shadow-oracle-success/20 active:scale-95",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-11 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    if (asChild) {
      return (
        <span
          ref={ref}
          className={cn(buttonVariants({ variant, size, className }))}
          {...props}
        >
          {children}
        </span>
      );
    }
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
