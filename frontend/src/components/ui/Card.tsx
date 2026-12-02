import type { ReactNode } from "react";
import { cn } from "./cn";

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
  padded?: boolean;
  elevated?: boolean;
  onClick?: () => void;
  cursorPointer?: boolean;
}

export function Card({
  title,
  children,
  className,
  padded = true,
  elevated = false,
  onClick,
  cursorPointer = false,
}: CardProps) {
  return (
    <section
      className={cn(
        "relative rounded-xl border border-oracle-border bg-oracle-card text-oracle-text transition-all duration-200 hover:border-oracle-primary/40",
        elevated && "shadow-lg",
        padded && "p-6",
        cursorPointer && "cursor-pointer",
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {title ? (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-oracle-text tracking-tight">{title}</h3>
        </div>
      ) : null}
      {children}
    </section>
  );
}

interface CardHeaderProps {
  className?: string;
}

export function CardHeader({ className }: CardHeaderProps) {
  return (
    <div className={cn("flex flex-col space-y-1.5 pb-2", className)} />
  );
}

interface CardTitleProps {
  className?: string;
  children: ReactNode;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn("text-lg font-semibold text-oracle-text tracking-tight", className)}>
      {children}
    </h3>
  );
}

interface CardDescriptionProps {
  className?: string;
  children: ReactNode;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <p className={cn("text-sm text-oracle-muted", className)}>{children}</p>
  );
}

interface CardContentProps {
  className?: string;
  children: ReactNode;
}

export function CardContent({ children, className }: CardContentProps) {
  return (
    <div className={cn("pt-0", className)}>{children}</div>
  );
}

interface CardFooterProps {
  className?: string;
  children: ReactNode;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={cn(
        "mt-6 flex items-center gap-2 pt-4 border-t border-oracle-border/50",
        className
      )}
    >
      {children}
    </div>
  );
}
