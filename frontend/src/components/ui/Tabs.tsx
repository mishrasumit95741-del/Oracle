import type { ReactNode } from "react";
import { cn } from "./cn";

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

export function TabsList({ children, className }: TabsListProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-md border border-oracle-border bg-oracle-panel p-1",
        className
      )}
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function TabsTrigger({
  active,
  children,
  onClick,
  className,
}: TabsTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-oracle-card border-oracle-border text-oracle-primary shadow-sm"
          : "text-oracle-muted hover:text-oracle-text hover:bg-oracle-elevated",
        className
      )}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  children: ReactNode;
  className?: string;
}

export function TabsContent({ children, className }: TabsContentProps) {
  return (
    <div className={cn("mt-3", className)}>{children}</div>
  );
}
